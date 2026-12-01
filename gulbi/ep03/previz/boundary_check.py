"""묶음 경계 점검 (힉스필드 3D Jutsu `scene_builder_3d_query_python`에 붙여넣어 실행)

묶음마다 첫 화면→끝 화면 사이의 카메라 변화를 재서, MAGI-2가 컷 없이 이을 수 있는지 본다.
기준 (gulbi/PRODUCTION_GUIDE.md 부록 '묶음 안 컷 방지 기준'):
  - orbit_dogside: 굴비 기준으로 카메라가 도는 각도 ≤ 45도
  - size_ratio: 굴비 화면 크기 변화 ≤ 2배
  - max_pan_deg_s: 카메라가 고개를 돌리는 속도 (급하게 휙 돌면 높음, 참고용)
"""
import bpy, math
from mathutils import Vector

sc = bpy.context.scene
O = bpy.data.objects
F = lambda t: 1 + round(t * 24)
cam = O["CAM_FLOW"]
dog = O["CHR_gulbi"]
# (묶음, 시작초, 끝초) — 에피소드마다 바꾼다
B = [("A", 0.0, 16.0), ("B", 16.0, 30.0), ("C", 30.0, 45.0), ("D", 45.0, 61.0),
     ("E", 61.0, 75.0), ("F", 75.0, 90.0), ("G", 90.0, 104.0), ("H", 104.0, 119.9)]


def state(t):
    sc.frame_set(F(t))
    dg = bpy.context.evaluated_depsgraph_get()
    c = cam.evaluated_get(dg).matrix_world
    d = dog.evaluated_get(dg).matrix_world
    cp = c.translation.copy()
    v = cp - (d.translation.copy() + Vector((0, 0, 0.3)))
    loc = d.inverted().to_3x3() @ v
    return dict(cp=cp, dist=v.length, wb=math.degrees(math.atan2(v.y, v.x)),
                lb=math.degrees(math.atan2(loc.y, loc.x)), size=cam.data.lens / max(v.length, 0.05),
                fwd=-(c.to_3x3() @ Vector((0, 0, 1))))


def adiff(a, b):
    return (b - a + 180) % 360 - 180


out = []
for n, t0, t1 in B:
    s, e = state(t0), state(t1)
    mx, travel, prev, pc, t = 0, 0, None, None, t0
    while t <= t1 + 1e-6:
        st = state(t)
        if prev is not None:
            mx = max(mx, math.degrees(prev.angle(st["fwd"])) / 0.25)
            travel += (st["cp"] - pc).length
        prev, pc, t = st["fwd"], st["cp"], t + 0.25
    orbit = round(abs(adiff(s["lb"], e["lb"])))
    ratio = round(max(e["size"] / s["size"], s["size"] / e["size"]), 2)
    out.append(dict(b=n, orbit_dogside=orbit, orbit_world=round(abs(adiff(s["wb"], e["wb"]))),
                    size_ratio=ratio, cam_travel_m=round(travel, 2), max_pan_deg_s=round(mx),
                    ok=orbit <= 45 and ratio <= 2.0))
result = out
