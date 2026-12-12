"""Original Faedra skeletons and contour construction. No font outlines are read.

Coordinates describe a compact humanist alphabet inside a unit ink box. Skia
expands the authored paths, unions junctions and softens terminals by 3 units.
Contours are sampled on a shared grid across masters, not traced from a font.
"""
from math import hypot, pi, sin, cos
import pathops
from fontTools.pens.basePen import BasePen
from fontTools.pens.transformPen import TransformPen
from fontTools.svgLib.path import parse_path

SAMPLES = 192


def ellipse(x, y, rx, ry):
    k = .55228475
    return f'M{x+rx},{y} C{x+rx},{y+k*ry} {x+k*rx},{y+ry} {x},{y+ry} C{x-k*rx},{y+ry} {x-rx},{y+k*ry} {x-rx},{y} C{x-rx},{y-k*ry} {x-k*rx},{y-ry} {x},{y-ry} C{x+k*rx},{y-ry} {x+rx},{y-k*ry} {x+rx},{y} Z'


class FlattenPen(BasePen):
    def __init__(self):
        super().__init__(None)
        self.contours = []
        self.points = []

    def _moveTo(self, point):
        self.points = [point]

    def _lineTo(self, point):
        self.points.append(point)

    def _curveToOne(self, a, b, c):
        p = self._getCurrentPoint()
        n = max(8, int((hypot(a[0]-p[0], a[1]-p[1]) + hypot(b[0]-a[0], b[1]-a[1]) + hypot(c[0]-b[0], c[1]-b[1])) / 3))
        for i in range(1, n+1):
            t = i/n
            self.points.append(tuple((1-t)**3*p[j]+3*(1-t)**2*t*a[j]+3*(1-t)*t*t*b[j]+t**3*c[j] for j in (0, 1)))

    def _qCurveToOne(self, b, c):
        p = self._getCurrentPoint()
        self._curveToOne(tuple(p[j]+2/3*(b[j]-p[j]) for j in (0, 1)), tuple(c[j]+2/3*(b[j]-c[j]) for j in (0, 1)), c)

    def _closePath(self):
        if len(self.points) > 2:
            self.contours.append(self.points)
        self.points = []

    def _endPath(self):
        raise ValueError('Expanded contours must be closed')


def area(points):
    return sum(a[0]*b[1]-b[0]*a[1] for a, b in zip(points, points[1:]+points[:1]))/2


def sample(contour, anchor=None, count=SAMPLES):
    # Start at the same geometric landmark before equal-arclength sampling.
    points = list(contour)
    if anchor is None:
        idx = min(range(len(points)), key=lambda i: (round(points[i][1], 1), points[i][0]))
    else:
        idx = min(range(len(points)), key=lambda i: hypot(points[i][0]-anchor[0], points[i][1]-anchor[1]))
    points = points[idx:] + points[:idx]
    edges = [(a, b, hypot(b[0]-a[0], b[1]-a[1])) for a, b in zip(points, points[1:]+points[:1])]
    length = sum(e[2] for e in edges)
    output, edge, consumed = [], 0, 0
    for i in range(count):
        distance = length*i/count
        while edge < len(edges)-1 and consumed+edges[edge][2] < distance:
            consumed += edges[edge][2]
            edge += 1
        a, b, span = edges[edge]
        t = (distance-consumed)/span if span else 0
        output.append((round(a[0]+t*(b[0]-a[0]), 3), round(a[1]+t*(b[1]-a[1]), 3)))
    return output


class Drawing:
    def __init__(self, width, height, stem):
        self.width, self.height, self.stem = width, height, stem
        self.path = pathops.Path()

    def stroke(self, svg, flat=False, factor=1):
        p = pathops.Path()
        t = self.stem*factor
        inset = 3 if flat else t/2
        transform = (self.width-90-t, 0, 0, self.height-2*inset, 45+t/2, inset)
        parse_path(svg, TransformPen(p.getPen(), transform))
        p.stroke(max(5, t-6), pathops.LineCap.BUTT_CAP, pathops.LineJoin.ROUND_JOIN, 4)
        # Dilation of a slightly thinner ribbon produces small-radius terminals.
        border = pathops.Path(p)
        border.stroke(6, pathops.LineCap.ROUND_CAP, pathops.LineJoin.ROUND_JOIN, 4)
        p.convertConicsToQuads(.25)
        border.convertConicsToQuads(.25)
        self.add(pathops.op(p, border, pathops.PathOp.UNION))

    def fill(self, svg):
        p = pathops.Path()
        parse_path(svg, p.getPen())
        self.add(p)

    def add(self, path):
        path.convertConicsToQuads(.25)
        self.path = pathops.op(self.path, path, pathops.PathOp.UNION)

    def contours(self):
        p = pathops.simplify(self.path, clockwise=True)
        pen = FlattenPen()
        p.draw(pen)
        # Exterior first, then counters, then disconnected dots/marks, stable by area.
        return sorted(pen.contours, key=lambda c: (-abs(area(c)), sum(x for x, y in c)/len(c)))


def latin(char, stem, dotted=True):
    widths = {'I':280,'J':440,'M':760,'W':850,'F':520,'E':540,'L':505,'T':560,
              'A':650,'V':640,'Y':610,'O':660,'Q':660,'C':620,'G':655,'D':640,
              'B':600,'P':575,'R':610,'S':565,'U':630,'N':650,'H':630,'K':605,'X':615,'Z':570,
              'i':235,'l':245,'j':320,'f':340,'t':360,'r':380,'m':780,'w':740,'v':535,
              'x':525,'y':535,'z':505,'s':485,'c':510,'o':560,'a':555,'e':540,
              'b':565,'d':565,'g':565,'p':565,'q':565,'h':565,'n':565,'u':565,'k':525}
    h = 720 if char.isupper() or char in 'bdfhklt' else 550
    d = Drawing(widths[char], h, stem)
    s = d.stroke
    oval = 'M1,.5 C1,.82 .85,1 .5,1 C.15,1 0,.82 0,.5 C0,.18 .15,0 .5,0 C.85,0 1,.18 1,.5 Z'
    c = 'M.94,.82 C.72,1.1 .18,1.07 .04,.7 C-.1,.34 .1,0 .47,0 C.68,0 .86,.06 .98,.2'
    specs = {
        'A':['M0,0 L.5,1 L1,0','M.19,.36 L.81,.36'],
        'B':['M0,0 L0,1','M0,1 L.49,1 C1.1,1 1.06,.54 .5,.54 L0,.54','M0,.54 L.53,.54 C1.15,.54 1.14,0 .51,0 L0,0'],
        'C':[c], 'D':['M0,0 L0,1','M0,1 L.31,1 C1.25,1 1.25,0 .31,0 L0,0'],
        'E':['M0,0 L0,1','M0,1 L1,1','M0,.51 L.81,.51','M0,0 L1,0'],
        'F':['M0,0 L0,1','M0,1 L1,1','M0,.52 L.82,.52'],
        'G':['M.94,.82 C.73,1.11 .18,1.08 .04,.7 C-.1,.34 .1,0 .47,0 C.68,0 .87,.06 1,.2 L1,.48 L.57,.48'],
        'H':['M0,0 L0,1','M1,0 L1,1','M0,.51 L1,.51'],
        'I':['M.5,0 L.5,1','M0,1 L1,1','M0,0 L1,0'],
        'J':['M1,1 L1,.29 C1,-.09 .13,-.1 0,.24','M.35,1 L1,1'],
        'K':['M0,0 L0,1','M1,1 L.04,.43','M.42,.66 L1,0'],
        'L':['M0,1 L0,0 L1,0'],
        'M':['M0,0 L0,1 L.5,.36 L1,1 L1,0'],
        'N':['M0,0 L0,1 L1,0 L1,1'], 'O':[oval],
        'P':['M0,0 L0,1','M0,1 L.49,1 C1.15,1 1.15,.47 .49,.47 L0,.47'],
        'Q':[oval,'M.58,.23 L1.04,-.12'],
        'R':['M0,0 L0,1','M0,1 L.49,1 C1.15,1 1.15,.47 .49,.47 L0,.47','M.49,.47 L1,0'],
        'S':['M.94,.84 C.74,1.12 .09,1.04 .04,.74 C-.01,.44 .99,.58 .99,.25 C.99,-.07 .24,-.08 0,.18'],
        'T':['M0,1 L1,1','M.5,1 L.5,0'],
        'U':['M0,1 L0,.31 C0,-.11 1,-.11 1,.31 L1,1'],
        'V':['M0,1 L.5,0 L1,1'], 'W':['M0,1 L.23,0 L.5,.74 L.77,0 L1,1'],
        'X':['M0,1 L1,0','M0,0 L1,1'], 'Y':['M0,1 L.5,.51 L1,1','M.5,.51 L.5,0'],
        'Z':['M0,1 L1,1 L0,0 L1,0'],
        'o':[oval], 'c':[c],
        'e':['M.02,.48 L1,.48 C1,.79 .84,1 .52,1 C.16,1 0,.8 0,.5 C0,.19 .19,0 .52,0 C.72,0 .88,.06 .98,.17'],
        'a':['M.04,.84 C.19,1.04 .91,1.14 .98,.74 L.98,0','M.98,.53 C.71,.68 .02,.63 .02,.27 C.02,-.06 .7,-.11 .98,.24'],
        'b':['M0,0 L0,1','M0,.56 C.35,.83 1,.76 1,.35 C1,-.06 .35,-.1 0,.17'],
        'd':['M1,0 L1,1','M1,.56 C.65,.83 0,.76 0,.35 C0,-.06 .65,-.1 1,.17'],
        'g':['M1,.96 L1,-.14 C1,-.55 .34,-.57 .08,-.37','M1,.73 C.64,1.18 0,1.03 0,.5 C0,-.03 .66,-.12 1,.29'],
        'h':['M0,0 L0,1','M0,.52 C.43,.9 1,.78 1,.43 L1,0'],
        'n':['M0,0 L0,1','M0,.72 C.43,1.23 1,1.04 1,.58 L1,0'],
        'm':['M0,0 L0,1','M0,.73 C.2,1.18 .5,1.07 .5,.59 L.5,0','M.5,.73 C.7,1.18 1,1.07 1,.59 L1,0'],
        'p':['M0,-.46 L0,1','M0,.73 C.35,1.12 1,1.04 1,.5 C1,-.04 .35,-.12 0,.27'],
        'q':['M1,-.46 L1,1','M1,.73 C.65,1.12 0,1.04 0,.5 C0,-.04 .65,-.12 1,.27'],
        'r':['M0,0 L0,1','M0,.67 C.3,1.06 .77,1.13 1,.88'],
        's':['M.96,.83 C.72,1.1 .07,1.03 .04,.73 C.01,.43 .98,.58 .98,.26 C.98,-.05 .3,-.1 .02,.17'],
        'u':['M0,1 L0,.36 C0,-.1 .62,-.12 1,.28','M1,0 L1,1'],
        'v':['M0,1 L.5,0 L1,1'], 'w':['M0,1 L.22,0 L.5,.77 L.78,0 L1,1'],
        'x':['M0,1 L1,0','M0,0 L1,1'],
        'y':['M0,1 L.53,.03','M1,1 L.48,-.24 C.36,-.53 .19,-.52 .05,-.43'],
        'z':['M0,1 L1,1 L0,0 L1,0'],
        'k':['M0,0 L0,1','M1,.73 L.02,.3','M.39,.46 L1,0'],
        'l':['M.35,1 L.35,.1 Q.35,0 .85,0'],
        't':['M.4,.94 L.4,.14 Q.4,-.04 1,.03','M0,.7 L1,.7'],
        'f':['M.33,0 L.33,.76 Q.33,1.08 1,.94','M0,.67 L.93,.67'],
        'i':['M.5,0 L.5,1'], 'j':['M.77,1 L.77,-.19 Q.77,-.55 0,-.4'],
    }
    for svg in specs[char]:
        is_stem = svg in ('M0,0 L0,1','M1,0 L1,1','M.5,0 L.5,1')
        s(svg, flat=is_stem)
    if char in 'ij' and dotted:
        d.fill(ellipse(d.width*.5 if char=='i' else 45+stem/2+(d.width-90-stem)*.77, 680, stem*.54, stem*.54))
    return d


def number(char, stem):
    d = Drawing(590, 720, stem)
    forms = {
        '0':['M.98,.5 C.98,.83 .83,1 .5,1 C.17,1 .02,.83 .02,.5 C.02,.17 .17,0 .5,0 C.83,0 .98,.17 .98,.5 Z'],
        '1':['M.14,.76 L.52,1 L.52,0','M.14,0 L.91,0'],
        '2':['M.04,.76 C.11,1.1 .88,1.1 .96,.78 C1.04,.48 .46,.36 .02,0 L1,0'],
        '3':['M.03,.83 C.24,1.13 .98,1.02 .98,.76 C.98,.56 .73,.51 .42,.51','M.42,.51 C1.16,.56 1.17,0 .56,0 C.3,0 .12,.08 .02,.2'],
        '4':['M.77,0 L.77,1 L0,.32 L1,.32'],
        '5':['M.94,1 L.12,1 L.04,.53 C.48,.75 .99,.54 .99,.27 C.99,-.07 .28,-.1 .02,.16'],
        '6':['M.92,.87 C.6,1.2 -.07,.96 .02,.35 C.09,-.15 .99,-.06 .99,.3 C.99,.67 .19,.71 .03,.34'],
        '7':['M0,1 L1,1 L.29,0'],
        '8':['M.5,.53 C-.13,.53 -.08,1 .5,1 C1.08,1 1.13,.53 .5,.53 C-.2,.53 -.15,0 .5,0 C1.15,0 1.2,.53 .5,.53 Z'],
        '9':['M.08,.13 C.4,-.2 1.07,.04 .98,.65 C.91,1.15 .01,1.06 .01,.7 C.01,.33 .81,.29 .97,.66'],
    }
    for svg in forms[char]:
        d.stroke(svg)
    return d


def mark(char, stem):
    d = Drawing(0, 0, stem)
    thick = stem*.45
    if char in '\u0300\u0301':
        side = 1 if char=='\u0301' else -1
        pts = [(-48*side,0),((-48+thick)*side,0),(60*side,78),((60-thick)*side,78)]
        d.fill('M'+' L'.join(f'{x},{y}' for x,y in pts)+' Z')
    elif char=='\u0302':
        d.fill(f'M-85,0 L{-85+thick},0 L0,{78-thick} L{85-thick},0 L85,0 L{thick/2},78 L{-thick/2},78 Z')
    elif char=='\u0306':
        d.fill(f'M-88,78 L{-88+thick},78 C{-88+thick},8 {88-thick},8 {88-thick},78 L88,78 C88,-26 -88,-26 -88,78 Z')
    elif char in '\u0303\u0309\u031b':
        p = pathops.Path()
        forms = {'\u0303':'M-91,18 C-42,100 33,-39 91,55', '\u0309':'M-27,64 C44,102 76,29 -2,3', '\u031b':'M0,0 C62,7 80,54 64,99'}
        parse_path(forms[char], p.getPen())
        p.stroke(thick, pathops.LineCap.ROUND_CAP, pathops.LineJoin.ROUND_JOIN, 4)
        d.add(p)
        # Fit top marks to a shared 78-unit stack envelope, leaving horn natural.
        if char!='\u031b':
            x0,y0,x1,y1 = d.path.bounds
            q = pathops.Path()
            d.path.draw(TransformPen(q.getPen(), (1,0,0,78/(y1-y0),0,-y0*78/(y1-y0))))
            d.path = q
    elif char=='\u0323':
        d.fill(ellipse(0,-28,24+stem*.04,24+stem*.04))
    return d


def punctuation(char, stem):
    if char=='−':
        d=Drawing(590,720,stem);d.stroke('M0,.46 L1,.46');return d
    widths = {'.':240,',':240,':':240,';':240,'!':245,'?':475,'(':330,')':330,'[':330,']':330,'{':370,'}':370,'/':430,'\\':430,'-':390,'–':590,'—':850,'_':550,'+':590,'=':590,'<':590,'>':590,'*':430,'#':720,'@':820,'%':760,'&':670,'$':590,'€':640,'£':590,'¥':640,'¢':540,'₫':565,'|':245,'^':460,'~':590,'`':280,"'":240,'"':350,'‘':240,'’':240,'“':350,'”':350,'…':680,'·':240,'×':590,'÷':590,'‰':950}
    d = Drawing(widths[char],720,stem)
    dot = lambda x,y: d.fill(ellipse(x,y,stem*.57,stem*.57))
    specs = {
        '!':['M.5,1 L.5,.26'], '?':['M0,.76 C.08,1.1 .89,1.1 .98,.79 C1.06,.51 .5,.54 .5,.28'],
        '(':[ 'M.9,1 C-.17,.78 -.17,.22 .9,0'], ')':['M.1,1 C1.17,.78 1.17,.22 .1,0'],
        '[':['M1,1 L0,1 L0,0 L1,0'],']':['M0,1 L1,1 L1,0 L0,0'],
        '{':['M1,1 Q.3,1 .3,.78 L.3,.61 Q.3,.5 0,.5 Q.3,.5 .3,.39 L.3,.22 Q.3,0 1,0'],
        '}':['M0,1 Q.7,1 .7,.78 L.7,.61 Q.7,.5 1,.5 Q.7,.5 .7,.39 L.7,.22 Q.7,0 0,0'],
        '/':['M0,0 L1,1'],'\\':['M0,1 L1,0'], '-':['M0,.43 L1,.43'],'–':['M0,.43 L1,.43'],'—':['M0,.43 L1,.43],'],
        '_':['M0,0 L1,0'],'+':['M0,.46 L1,.46','M.5,.15 L.5,.77'], '=':['M0,.29 L1,.29','M0,.64 L1,.64'],
        '<':['M1,.84 L0,.46 L1,.08'],'>':['M0,.84 L1,.46 L0,.08'],
        '|':['M.5,0 L.5,1'], '^':['M0,.6 L.5,1 L1,.6'],'~':['M0,.4 C.3,.77 .7,.12 1,.5'],
        '*':['M.5,.9 L.5,.38','M0,.74 L1,.53','M0,.53 L1,.74'],
        '#':['M.3,0 L.45,1','M.62,0 L.77,1','M0,.32 L1,.32','M0,.68 L1,.68'],
        '%':['M.1,0 L.9,1',ellipse(.2,.8,.18,.2),ellipse(.8,.2,.18,.2)],
        '&':['M1,.03 L.16,.73 C-.08,1.06 .64,1.12 .66,.83 C.68,.6 .02,.57 .02,.26 C.02,-.12 .86,-.1 1,.48'],
        '@':['M.73,.68 C.25,.99 .18,.17 .66,.3 L.74,.71 L.67,.25 C1.14,.04 1.21,.94 .6,1 C-.14,1.07 -.21,.01 .39,-.04 C.64,-.07 .82,-.02 .96,.08'],
        '×':['M0,.15 L1,.78','M0,.78 L1,.15'],'÷':['M0,.46 L1,.46'],
    }
    if char in '.,:;…·':
        if char== '…':
            for x in (130,340,550): dot(x,45)
        elif char=='·': dot(120,320)
        else:
            dot(120,45 if char in '.,' else 160)
            if char in ':;': dot(120,435)
            if char in ',;':
                y = 45 if char==',' else 160
                d.fill(f'M90,{y} L150,{y} L140,{y-70} L75,{y-130} L58,{y-110} L100,{y-53} Z')
    elif char in "'\"‘’“”`":
        for x in ([105,245] if char in '\"“”' else [120]):
            d.fill(f'M{x-20},720 L{x+26},720 L{x+12},565 L{x-23},565 Z')
    elif char=='₫':
        d = latin('d',stem)
        d.stroke('M.38,.98 L1.05,.98',factor=.68)
        d.stroke('M.05,-.22 L.96,-.22',factor=.68)
    elif char in '$€£¥¢':
        base = {'$':'S','€':'C','£':'L','¥':'Y','¢':'c'}[char]
        d = latin(base,stem)
        if char=='$': d.stroke('M.5,-.1 L.5,1.1',factor=.63)
        if char in '€£':
            d.stroke('M-.02,.4 L.65,.4',factor=.65)
            if char=='€': d.stroke('M-.02,.6 L.65,.6',factor=.65)
            else: d.stroke('M0,.7 C0,1.1 .6,1.1 .82,.91')
        if char=='¥':
            d.stroke('M.19,.36 L.81,.36',factor=.65)
            d.stroke('M.19,.2 L.81,.2',factor=.65)
        if char=='¢': d.stroke('M.55,-.12 L.55,1.12',factor=.63)
    elif char=='‰':
        d.stroke(specs['%'][0],factor=.6)
        for svg in [ellipse(.16,.8,.13,.2),ellipse(.59,.2,.13,.2),ellipse(.92,.2,.13,.2)]: d.stroke(svg,factor=.35)
    else:
        for svg in specs[char]: d.stroke(svg.replace('],',''),factor=.6 if char=='%' else .7 if char=='@' else 1)
        if char in '!?': dot(d.width/2,43)
        if char=='÷':
            dot(d.width/2,560); dot(d.width/2,100)
    return d
