"""Refrigeration cycle calculation for my R-134a machine.

Run:  pip install CoolProp numpy
      python cycle.py

These are calculated values for the ideal cycle at one operating point,
not lab readings. Change the inputs below to try another point.
"""
import math
import numpy as np
from CoolProp.CoolProp import PropsSI as P

GAS = "R134a"
ATM, PSI, K = 101325.0, 6894.757, 273.15

# ---- inputs ---------------------------------------------------------------
T_EVAP_C = -13.0                 # evaporating temperature
P_COND = 120 * PSI + ATM         # 120 psi on a gauge, as absolute pressure
ETA_S = 0.70                     # compressor efficiency for the dashed line
DISPLACEMENT = 3.5e-6            # m3 per turn, maker's listing for the QD35H
RPM = 2900                       # two-pole motor on 50 Hz, with slip
RATED_COOLING, RATED_INPUT = 80.0, 76.0        # W, maker's listing
RATE_EVAP, RATE_COND, RATE_GAS = -23.3, 54.4, 32.2   # ASHRAE low-temperature test point, C
CAP_ID = 0.036 * 0.0254          # m, inner diameter used for the capillary tube
EVAP_OD, EVAP_LEN, SUCTION_LEN = 6.35e-3, 2.04, 0.35  # m, lengths are approximate
T_ROOM_C = 25.0


def state(**kw):
    (a, x), (b, y) = kw.items()
    g = lambda out: P(out, a, x, b, y, GAS)
    return dict(T=g("T") - K, p=g("P") / 1e5, h=g("H") / 1e3, s=g("S") / 1e3, v=1 / g("D"), x=g("Q"))


# ---- 1. ideal cycle -------------------------------------------------------
p_evap = P("P", "T", T_EVAP_C + K, "Q", 1, GAS)
s1 = state(P=p_evap, Q=1)                       # saturated vapor enters the compressor
s2 = state(P=P_COND, S=s1["s"] * 1e3)           # compressed with no entropy change
s3 = state(P=P_COND, Q=0)                       # saturated liquid leaves the condenser
s4 = state(P=p_evap, H=s3["h"] * 1e3)           # throttled with no enthalpy change
q_l, w, q_h = s1["h"] - s4["h"], s2["h"] - s1["h"], s2["h"] - s3["h"]
cop = q_l / w
cop_carnot = (T_EVAP_C + K) / (s3["T"] - T_EVAP_C)
s2r = state(P=P_COND, H=(s1["h"] + w / ETA_S) * 1e3)

# ---- 2. compressor: fit one clearance term to the maker's rating ----------
sweep = DISPLACEMENT * RPM / 60
pe_r, pc_r = P("P", "T", RATE_EVAP + K, "Q", 1, GAS), P("P", "T", RATE_COND + K, "Q", 0, GAS)
h_in = P("H", "P", pe_r, "T", RATE_GAS + K, GAS)
h_liq = P("H", "P", pc_r, "T", RATE_GAS + K, GAS)
m_r = RATED_COOLING / (h_in - h_liq)
ev_r = m_r / P("D", "P", pe_r, "T", RATE_GAS + K, GAS) / sweep
CLEAR = (1 - ev_r) / ((pc_r / pe_r) ** (1 / 1.1) - 1)


def compressor(te):
    """Mass flow (kg/s) and volumetric efficiency at evaporating temperature te (C)."""
    p = P("P", "T", te + K, "Q", 1, GAS)
    ev = 1 - CLEAR * ((P_COND / p) ** (1 / 1.1) - 1)
    return ev * sweep * P("D", "P", p, "T", RATE_GAS + K, GAS), ev


# ---- 3. capillary tube: homogeneous, adiabatic, saturated liquid at inlet --
def tube_length(m, pe, d=CAP_ID, n=1500):
    """Tube length (m) that passes mass flow m, stopping early if the flow chokes."""
    G = m / (math.pi * d * d / 4)
    p = np.linspace(P_COND, pe, n)
    hf, hg = P("H", "P", p, "Q", 0, GAS), P("H", "P", p, "Q", 1, GAS)
    vf, vg = 1 / P("D", "P", p, "Q", 0, GAS), 1 / P("D", "P", p, "Q", 1, GAS)
    mf, mg = P("V", "P", p, "Q", 0, GAS), P("V", "P", p, "Q", 1, GAS)
    h0 = hf[0] + 0.5 * (G * vf[0]) ** 2
    vfg = vg - vf
    a, b, c = vfg**2 * G * G / 2, hg - hf + vf * vfg * G * G, hf - h0 + (G * vf) ** 2 / 2
    x = (-b + np.sqrt(b * b - 4 * a * c)) / (2 * a)
    v, mu = vf + x * vfg, x * mg + (1 - x) * mf
    fr = 0.33 / (G * d / mu) ** 0.25
    mid = lambda q: (q[1:] + q[:-1]) / 2
    dl = (-np.diff(p) - G * G * np.diff(v)) * 2 * d / (mid(fr) * mid(v) * G * G)
    return float(dl[: int(np.argmax(dl <= 0))].sum() if (dl <= 0).any() else dl.sum())


te_grid = np.arange(-2.0, -20.01, -0.5)
len_grid = np.array([tube_length(compressor(t)[0], P("P", "T", t + K, "Q", 1, GAS)) for t in te_grid])


# ---- 4. heat the bare coil can pick up from still air ----------------------
def coil_heat():
    tf, dt = (T_EVAP_C + T_ROOM_C) / 2 + K, T_ROOM_C - T_EVAP_C
    a = lambda o: P(o, "T", tf, "P", ATM, "Air")
    nu, pr = a("V") / a("D"), a("PRANDTL")
    ra = 9.81 / tf * dt * EVAP_OD**3 / (nu * nu / pr)
    nus = (0.60 + 0.387 * ra ** (1 / 6) / (1 + (0.559 / pr) ** (9 / 16)) ** (8 / 27)) ** 2
    h_rad = 0.95 * 5.67e-8 * ((T_ROOM_C + K) ** 4 - (T_EVAP_C + K) ** 4) / dt
    return (nus * a("L") / EVAP_OD + h_rad) * math.pi * EVAP_OD * (EVAP_LEN + SUCTION_LEN) * dt


if __name__ == "__main__":
    print("state   T C     p bar    h kJ/kg   s kJ/kgK   v m3/kg   quality")
    for name, st in zip("1234", (s1, s2, s3, s4)):
        x = f"{st['x']:.2f}" if 0 <= st["x"] <= 1 else "-"
        print(f"  {name}   {st['T']:6.1f}  {st['p']:6.2f}   {st['h']:7.1f}   {st['s']:7.4f}   {st['v']:8.5f}   {x}")
    print(f"cooling {q_l:.1f}  work {w:.1f}  heat out {q_h:.1f} kJ/kg")
    print(f"COP {cop:.2f}   Carnot {cop_carnot:.2f}   pressure ratio {s2['p'] / s1['p']:.1f}")
    print(f"with {ETA_S:.0%} efficiency: work {w / ETA_S:.1f}, COP {cop * ETA_S:.2f}, gas leaves at {s2r['T']:.0f} C")
    m, ev = compressor(T_EVAP_C)
    print(f"flow {m * 1e3:.2f} g/s, volumetric efficiency {ev:.2f}, compressor could move {m * q_l * 1e3:.0f} W")
    print(f"bare coil in still air could pick up about {coil_heat():.0f} W")
    for L in (2, 3, 4, 5, 6):
        print(f"capillary {L} m -> evaporator {np.interp(L, len_grid, te_grid):.1f} C")
