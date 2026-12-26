"""Builds the program of the box without the Arduino IDE.

    python build.py <folder of the tools> [folder for the result]

The folder holds four packages of Espressif, unpacked: esp32-core, esp32s3-libs, xtensa-esp-elf and esptool (the addresses
stand in https://espressif.github.io/arduino-esp32/package_esp32_index.json). -> beram.bin, everything in one file, to be
written to the board at address 0:  esptool --chip esp32s3 write-flash 0 beram.bin
"""
import hashlib
import os
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

HERE = Path(__file__).resolve().parent
TOOLS = Path(sys.argv[1]).resolve()
OUT = Path(sys.argv[2]).resolve() if len(sys.argv) > 2 else HERE / 'out'
LIBRARIES = ['Wire', 'SPI', 'WiFi', 'Network', 'NetworkClientSecure', 'Preferences', 'WebServer', 'DNSServer', 'AsyncUDP', 'ESP_I2S', 'FS', 'Hash']
SCHEME, MEMORY, FLASH = 'app3M_fat9M_16MB', 'qio_opi', '16MB'


def one(name, inside):
    """The folder in TOOLS that has this inside, wherever it was unpacked."""
    found = next((p.parent for p in [*TOOLS.glob(inside), *TOOLS.glob(f'*/{inside}'), *TOOLS.glob(f'*/*/{inside}'), *TOOLS.glob(f'*/*/*/{inside}')]), None)
    if not found: raise SystemExit(f'{name} is not in {TOOLS}')
    return found


core, sdk = one('esp32-core', 'platform.txt'), one('esp32s3-libs', 'sdkconfig'); exe = '.exe' if os.name == 'nt' else ''
gcc = one('xtensa-esp-elf', f'bin/xtensa-esp32s3-elf-g++{exe}'); esptool = one('esptool', f'esptool{exe}') / f'esptool{exe}'
slash = lambda p: str(p).replace('\\', '/')
flags = ['-DF_CPU=240000000L', '-DARDUINO=10819', '-DARDUINO_ESP32S3_DEV', '-DARDUINO_ARCH_ESP32', '-DARDUINO_BOARD="ESP32S3_DEV"', '-DARDUINO_VARIANT="esp32s3"', f'-DARDUINO_PARTITION_{SCHEME}', '-DARDUINO_HOST_OS="any"', '-DARDUINO_FQBN="beram"', '-DESP32=ESP32', '-DCORE_DEBUG_LEVEL=0', '-DARDUINO_RUNNING_CORE=1', '-DARDUINO_EVENT_RUNNING_CORE=1', '-DBOARD_HAS_PSRAM', '-DARDUINO_USB_MODE=1', '-DARDUINO_USB_CDC_ON_BOOT=1', '-DARDUINO_USB_MSC_ON_BOOT=0', '-DARDUINO_USB_DFU_ON_BOOT=0',
         f'@{slash(sdk)}/flags/defines', '-iprefix', f'{slash(sdk)}/include/', f'@{slash(sdk)}/flags/includes', f'-I{slash(sdk)}/{MEMORY}/include', f'-I{slash(core)}/cores/esp32', f'-I{slash(core)}/variants/esp32s3', *[f'-I{slash(core)}/libraries/{l}/src' for l in LIBRARIES]]


def compile_(source, more=(), loud=False):
    kind = {'.c': 'c', '.S': 'S'}.get(source.suffix, 'cpp'); name = hashlib.sha1(slash(source).encode()).hexdigest()[:8]; target = OUT / 'objects' / f'{source.stem}-{name}.o'
    if not loud and target.exists() and target.stat().st_mtime > source.stat().st_mtime: return target, ''
    options = target.with_suffix('.txt'); options.write_text('\n'.join(f'"{f}"' if ' ' in f and not f.startswith('@') else f.replace('"', '\\"') for f in [*flags, *more]), encoding='utf8')
    run = subprocess.run([str(gcc / f"xtensa-esp32s3-elf-{'g++' if kind == 'cpp' else 'gcc'}{exe}"), '-c', f'@{slash(sdk)}/flags/{kind}_flags', *(['-Wall', '-Wextra', '-Wno-misleading-indentation', '-Wno-unused-parameter', '-Wno-missing-field-initializers'] if loud else ['-w']), '-Os', *(['-x', 'assembler-with-cpp'] if kind == 'S' else ['-x', 'c++'] if source.suffix == '.ino' else []), f'@{slash(options)}', slash(source), '-o', slash(target)], capture_output=True, text=True, encoding='utf8', errors='replace')
    if run.returncode: raise SystemExit(f'{source.name}:\n{run.stderr[-6000:]}')
    return target, run.stderr


def main():
    (OUT / 'objects').mkdir(parents=True, exist_ok=True); sources = [p for s in ('*.c', '*.cpp', '*.S') for p in (core / 'cores' / 'esp32').rglob(s)] + [p for l in LIBRARIES for s in ('*.c', '*.cpp') for p in (core / 'libraries' / l / 'src').rglob(s)]
    with ThreadPoolExecutor(max(2, (os.cpu_count() or 4) - 2)) as pool: objects = [slash(o) for o, _ in pool.map(lambda p: compile_(p, ['-DARDUINO_CORE_BUILD'] if 'cores' in p.parts else []), sources)]
    ours, said = compile_(HERE / 'beram' / 'beram.ino', loud=True); print(said.strip()[-5000:] or 'our own code: no warning')
    everything = OUT / 'objects.txt'; everything.write_text('\n'.join([slash(ours), *objects])); elf = OUT / 'box.elf'
    run = subprocess.run([str(gcc / f'xtensa-esp32s3-elf-g++{exe}'), f'-Wl,--Map={slash(OUT)}/box.map', f'-L{slash(sdk)}/lib', f'-L{slash(sdk)}/ld', f'-L{slash(sdk)}/{MEMORY}', *[f'-Wl,--wrap={w}' for w in ('esp_panic_handler', 'esp_bt_mem_release', 'esp_bt_controller_mem_release', '_Z21esp_matter_mem_callocjj', '_Z22esp_matter_mem_reallocPvj', '_Z19esp_matter_mem_freePv')], f'@{slash(sdk)}/flags/ld_flags', f'@{slash(sdk)}/flags/ld_scripts', '-Wl,--start-group', f'@{slash(everything)}', f'@{slash(sdk)}/flags/ld_libs', '-Wl,--end-group', '-Wl,-EL', '-o', slash(elf)], capture_output=True, text=True, encoding='utf8', errors='replace')
    if run.returncode: raise SystemExit(run.stderr[-6000:])
    tool = lambda *a: subprocess.run([str(esptool), '--chip', 'esp32s3', *map(str, a)], check=True, capture_output=True, text=True)
    boot = next(p for p in [sdk / 'bin' / f'bootloader_{MEMORY.split("_")[0]}_80m.elf', *(sdk / 'bin').glob('bootloader_qio_80m.elf')] if p.exists()); look = ['--flash-mode', 'dio', '--flash-freq', '80m', '--flash-size', FLASH]
    tool('elf2image', *look, '-o', OUT / 'boot.bin', boot); tool('elf2image', *look, '--elf-sha256-offset', '0xb0', '-o', OUT / 'box.bin', elf)
    subprocess.run([sys.executable, str(core / 'tools' / 'gen_esp32part.py'), '-q', str(core / 'tools' / 'partitions' / f'{SCHEME}.csv'), str(OUT / 'parts.bin')], check=True)
    tool('merge-bin', '-o', OUT / 'beram.bin', '--flash-mode', 'keep', '--flash-freq', 'keep', '--flash-size', 'keep', '0x0', OUT / 'boot.bin', '0x8000', OUT / 'parts.bin', '0xe000', core / 'tools' / 'partitions' / 'boot_app0.bin', '0x10000', OUT / 'box.bin')
    size = (OUT / 'box.bin').stat().st_size; print(f'beram.bin: the program needs {size / 1e6:.2f} of 3.15 MB')


if __name__ == '__main__': main()
