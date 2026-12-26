"""Where is copper thinner, or the room between copper narrower, than a factory can make? Looks at a picture, whatever it
belongs to. A factory complained about places that the first check in board.py had not seen: needles of ground copper that
were left between two round cuts. Such a needle comes off in the bath and lies down where it likes."""
import numpy as np
from scipy import ndimage as nd

ALL = np.ones((3, 3))


def places(shape, dots, least):
    """-> [(row, column, how wide in mm)]: necks and needles of the shape that are narrower than least. The rounding of a corner is none."""
    deep = nd.distance_transform_edt(shape); fits = nd.distance_transform_edt(~(deep >= least * dots / 2)) < least * dots / 2 + .5; ids, _ = nd.label(shape & ~fits, ALL); out = []
    for k, box in enumerate(nd.find_objects(ids), 1):
        a, b = (slice(max(0, s.start - 2), s.stop + 2) for s in box); me = ids[a, b] == k
        ways = nd.label(nd.binary_dilation(me, ALL) & fits[a, b] & shape[a, b], ALL)[1]; long = max(box[0].stop - box[0].start, box[1].stop - box[1].start) / dots
        if ways == 1 and long < .3: continue                    # a corner
        if ways != 1 and me.sum() < 3: continue
        inside = np.where(me, deep[a, b], 0); r, c = np.unravel_index(inside.argmax(), inside.shape); out.append((a.start + r, b.start + c, round(2 * float(inside.max()) / dots, 3)))
    return out
