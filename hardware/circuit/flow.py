"""How does a current find its way through the copper? The copper is a net of small squares, every square a resistor (35 µm:
half a thousandth of an ohm). Tells the volts lost and the narrowest squeeze on the way, in amperes per millimetre."""
import numpy as np
from scipy.ndimage import label
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve

SQUARE = .0005


def flow(copper, dots, holes, into, out, amps, step=4):
    """copper: two pictures; holes: [(x, row from the top in mm, wide)], joined on both sides; into, out: such holes. -> volts lost, amperes per millimetre outside of the pads"""
    m = [c[step // 2::step, step // 2::step] for c in copper]; H, W = m[0].shape; fine = dots / step; near = lambda x, y, r: [(s, i, j) for s in (0, 1) for i in range(max(0, int((y - r) * fine)), min(H, int((y + r) * fine) + 2)) for j in range(max(0, int((x - r) * fine)), min(W, int((x + r) * fine) + 2)) if np.hypot((j + .5) / fine - x, (i + .5) / fine - y) <= r and m[s][i, j]]
    ids = [label(a)[0] for a in m]; keep = set(); work = {(s, ids[s][i, j]) for h in into for s, i, j in near(*h)}
    while work - keep:                                         # only the copper this current can reach
        keep |= work
        for h in holes:
            on = {(s, ids[s][i, j]) for s, i, j in near(*h)}
            if on & keep: work |= on
    number = -np.ones((2, H, W), int); mask = np.stack([np.isin(ids[s], [k for t, k in keep if t == s and k]) for s in (0, 1)]); number[mask] = np.arange(mask.sum()); n = int(mask.sum()); rows, cols, val = [], [], []
    def join(a, b, g): rows.extend((a, b, a, b)); cols.extend((a, b, b, a)); val.extend((g, g, -g, -g))
    for axis in (1, 2):
        a = number[:, :-1] if axis == 1 else number[:, :, :-1]; b = number[:, 1:] if axis == 1 else number[:, :, 1:]; both = (a >= 0) & (b >= 0); join(a[both], b[both], np.full(both.sum(), 1 / SQUARE))
    inside = np.zeros_like(mask)
    for h in holes:
        spots = [number[q] for q in near(h[0], h[1], h[2] / 2)]; spots = [q for q in spots if q >= 0]
        for a, b in zip(spots, spots[1:]): join(np.array([a]), np.array([b]), np.array([1e6]))
        for q in near(h[0], h[1], h[2] / 2 + .15): inside[q] = True
    push = np.zeros(n)
    for where, sign in ((into, 1), (out, -1)):
        for h in where: spots = [number[q] for q in near(h[0], h[1], h[2] / 2) if number[q] >= 0]; push[spots] += sign * amps / len(where) / len(spots)
    A = coo_matrix((np.concatenate(val), (np.concatenate(rows), np.concatenate(cols))), shape=(n, n)).tocsr(); A[0, 0] += 1; v = spsolve(A, push); V = np.full((2, H, W), np.nan); V[mask] = v
    pick = lambda where: np.mean([V[q] for h in where for q in near(h[0], h[1], h[2] / 2) if mask[q]])
    dx = np.abs(np.diff(V, axis=2)) / SQUARE * fine; dy = np.abs(np.diff(V, axis=1)) / SQUARE * fine; d = np.zeros((2, H, W)); d[:, :, :-1] = np.nan_to_num(dx); d[:, :-1] = np.hypot(d[:, :-1], np.nan_to_num(dy)); d[inside] = 0; q = np.unravel_index(d.argmax(), d.shape)
    return float(pick(into) - pick(out)), float(d.max()), ('front', 'back')[q[0]], round((q[2] + .5) / fine, 1), round((q[1] + .5) / fine, 1)
