from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import uuid, math

app = FastAPI(title="Beef Noodle Location Analysis API")

# ── CORS ─────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =====================================================================
# DATA  (mirrors the React components' hard-coded datasets)
# =====================================================================

LOCATIONS = [
    {
        "id": "siam",
        "group": "recommend",
        "name": "สยาม–ราชเทวี",
        "name_en": "Siam-Ratchathewi",
        "lat": 13.7466,
        "lng": 100.5330,
        "info": "คะแนนรวมสูงสุดในโซน — เดินเท้าหนาแน่น ใกล้ออฟฟิศและ BTS",
        "pop_density": 82,
        "income_index": 75,
        "foot_traffic": 91,
        "rent_per_sqm": 1200,
    },
    {
        "id": "asok",
        "group": "high",
        "name": "อโศก",
        "name_en": "Asok",
        "lat": 13.7368,
        "lng": 100.5602,
        "info": "พนักงานออฟฟิศหนาแน่นช่วงเที่ยง กำลังซื้อสูง",
        "pop_density": 78,
        "income_index": 80,
        "foot_traffic": 85,
        "rent_per_sqm": 1350,
    },
    {
        "id": "pratunam",
        "group": "high",
        "name": "ประตูน้ำ",
        "name_en": "Pratunam",
        "lat": 13.7524,
        "lng": 100.5406,
        "info": "ผู้คนพลุกพล่านตลอดวัน ใกล้แหล่งช้อปปิ้ง",
        "pop_density": 88,
        "income_index": 60,
        "foot_traffic": 94,
        "rent_per_sqm": 1100,
    },
    {
        "id": "thonglor",
        "group": "competitor",
        "name": "ทองหล่อ ซ.10",
        "name_en": "Thonglor Soi 10",
        "lat": 13.7305,
        "lng": 100.5813,
        "info": "ร้านก๋วยเตี๋ยวเนื้อ 3 ร้านในระยะ 300 ม. คะแนนเฉลี่ย 4.2",
        "pop_density": 65,
        "income_index": 90,
        "foot_traffic": 60,
        "rent_per_sqm": 1600,
    },
    {
        "id": "silom",
        "group": "competitor",
        "name": "สีลม ซ.4",
        "name_en": "Silom Soi 4",
        "lat": 13.7256,
        "lng": 100.5300,
        "info": "คู่แข่งรายใหญ่ 1 ราย เปิดมากว่า 10 ปี",
        "pop_density": 72,
        "income_index": 78,
        "foot_traffic": 70,
        "rent_per_sqm": 1400,
    },
    {
        "id": "ari",
        "group": "gap",
        "name": "อารีย์เหนือ",
        "name_en": "Ari North",
        "lat": 13.7793,
        "lng": 100.5448,
        "info": "ความหนาแน่นสูงแต่ยังไม่มีร้านก๋วยเตี๋ยวเนื้อในระยะ 500 ม.",
        "pop_density": 70,
        "income_index": 72,
        "foot_traffic": 68,
        "rent_per_sqm": 950,
    },
    {
        "id": "sathorn",
        "group": "gap",
        "name": "สาทรใต้",
        "name_en": "South Sathorn",
        "lat": 13.7145,
        "lng": 100.5296,
        "info": "คอนโดใหม่จำนวนมาก ยังไม่มีร้านอาหารเช้า-เที่ยงรองรับ",
        "pop_density": 68,
        "income_index": 70,
        "foot_traffic": 55,
        "rent_per_sqm": 900,
    },
]

COMPETITORS = [
    {"name": "เจ๊หมวยเนื้อตุ๋น", "name_en": "Jeh Muay Braised Beef", "rating": 4.6, "reviews": 1200, "popularity": 92, "distance": 180},
    {"name": "ป้าแดงก๋วยเตี๋ยวเนื้อ", "name_en": "Pa Daeng Beef Noodle", "rating": 4.3, "reviews": 850, "popularity": 78, "distance": 320},
    {"name": "บ้านเนื้อสด", "name_en": "Baan Nuea Sod", "rating": 4.0, "reviews": 210, "popularity": 55, "distance": 410},
    {"name": "ก๋วยเตี๋ยวเนื้อลุงสมชาย", "name_en": "Uncle Somchai Beef Noodle", "rating": 3.8, "reviews": 95, "popularity": 40, "distance": 560},
    {"name": "เนื้อตุ๋นยกน้ำ (ร้านใหม่)", "name_en": "Nuea Tun Yok Nam (New)", "rating": 4.4, "reviews": 60, "popularity": 35, "distance": 240},
    {"name": "เนื้อนุ่มริมทาง", "name_en": "Nuea Num Rim Tang", "rating": 4.1, "reviews": 430, "popularity": 60, "distance": 490},
]

ZONES = [
    {"name": "สยาม–ราชเทวี", "name_en": "Siam-Ratchathewi", "weekly_sales": 33790, "comp_strength": 45},
    {"name": "อโศก", "name_en": "Asok", "weekly_sales": 29900, "comp_strength": 55},
    {"name": "ประตูน้ำ", "name_en": "Pratunam", "weekly_sales": 28400, "comp_strength": 50},
    {"name": "ทองหล่อ", "name_en": "Thonglor", "weekly_sales": 19600, "comp_strength": 85},
    {"name": "อารีย์เหนือ", "name_en": "Ari North", "weekly_sales": 26300, "comp_strength": 35},
    {"name": "สาทรใต้", "name_en": "South Sathorn", "weekly_sales": 22100, "comp_strength": 40},
]

FEASIBILITY_DEFAULTS = {
    "revenue": 146832,
    "fixed_cost": 45000,
    "variable_pct": 35,
    "investment": 350000,
    "price_per_bowl": 60,
}


# =====================================================================
# MODELS
# =====================================================================

class AnalysisRequest(BaseModel):
    location_id: str
    revenue: Optional[float] = None
    fixed_cost: Optional[float] = None
    variable_pct: Optional[float] = None
    investment: Optional[float] = None

class AnalysisResult(BaseModel):
    analysis_id: str
    location: dict
    competitors_nearby: int
    predicted_monthly_sales: float
    profit: float
    margin_pct: float
    roi_annual_pct: float
    payback_months: float
    score: int
    recommendation: str


# =====================================================================
# HELPER
# =====================================================================

def _compute_score(loc: dict, revenue: float, fixed: float, var_pct: float, invest: float) -> dict:
    """Run the simplified 6-layer scoring model."""
    # Variable cost & profit
    variable_cost = revenue * (var_pct / 100)
    total_cost = fixed + variable_cost
    profit = revenue - total_cost
    margin = (profit / revenue * 100) if revenue > 0 else 0
    roi = ((profit * 12) / invest * 100) if invest > 0 else 0
    payback = (invest / profit) if profit > 0 else float("inf")

    # Count nearby competitors
    nearby = sum(1 for c in COMPETITORS if c["distance"] <= 500)

    # Composite score  (area 30 % + competitor 20 % + feasibility 50 %)
    area_score = (loc.get("pop_density", 70) + loc.get("foot_traffic", 70)) / 2
    comp_penalty = min(nearby * 10, 40)
    feasibility_score = min(100, max(0, roi / 2))
    composite = int(area_score * 0.30 + (100 - comp_penalty) * 0.20 + feasibility_score * 0.50)

    if composite >= 75:
        rec = f"✅ GO — เปิดร้านที่ {loc['name']} (Counter Take-Away)"
    elif composite >= 50:
        rec = f"⚠️ CONDITIONAL — {loc['name']} มีศักยภาพ แต่ต้องลดต้นทุน"
    else:
        rec = f"❌ NO-GO — {loc['name']} ไม่คุ้มค่าที่พารามิเตอร์ปัจจุบัน"

    return {
        "competitors_nearby": nearby,
        "predicted_monthly_sales": round(revenue, 2),
        "profit": round(profit, 2),
        "margin_pct": round(margin, 1),
        "roi_annual_pct": round(roi, 1),
        "payback_months": round(payback, 1) if payback != float("inf") else -1,
        "score": composite,
        "recommendation": rec,
    }


# =====================================================================
# GET  endpoints  (Exercise 4)
# =====================================================================

@app.get("/")
def root():
    return {"message": "Beef Noodle Location Analysis API", "version": "1.0"}


@app.get("/locations")
def get_locations():
    """Return all candidate locations."""
    return LOCATIONS


@app.get("/locations/{location_id}")
def get_location(location_id: str):
    """Return a single location by ID."""
    for loc in LOCATIONS:
        if loc["id"] == location_id:
            return loc
    raise HTTPException(status_code=404, detail=f"Location '{location_id}' not found")


@app.get("/competitors")
def get_competitors():
    """Return all competitor shops."""
    return COMPETITORS


@app.get("/zones")
def get_zones():
    """Return predictive-analytics zone data."""
    return ZONES


@app.get("/feasibility")
def get_feasibility():
    """Return default feasibility parameters."""
    return FEASIBILITY_DEFAULTS


# =====================================================================
# POST  endpoint  (Exercise 5)
# =====================================================================

@app.post("/analysis", response_model=AnalysisResult)
def run_analysis(req: AnalysisRequest):
    """Accept a location + optional overrides → return decision-support result."""
    # Find location
    loc = None
    for l in LOCATIONS:
        if l["id"] == req.location_id:
            loc = l
            break
    if loc is None:
        raise HTTPException(status_code=404, detail=f"Location '{req.location_id}' not found")

    # Use defaults where not provided
    rev = req.revenue if req.revenue is not None else FEASIBILITY_DEFAULTS["revenue"]
    fc  = req.fixed_cost if req.fixed_cost is not None else FEASIBILITY_DEFAULTS["fixed_cost"]
    vp  = req.variable_pct if req.variable_pct is not None else FEASIBILITY_DEFAULTS["variable_pct"]
    inv = req.investment if req.investment is not None else FEASIBILITY_DEFAULTS["investment"]

    result = _compute_score(loc, rev, fc, vp, inv)

    return {
        "analysis_id": str(uuid.uuid4())[:8],
        "location": loc,
        **result,
    }
