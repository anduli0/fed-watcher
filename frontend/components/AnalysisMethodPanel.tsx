"use client";
import { useLang } from "@/context/LanguageContext";

const AGENT_DESCRIPTIONS = {
  en: [
    {
      id: 1, name: "Behavioral Analysis", icon: "👁",
      how: "Analyzes Fed Chair body language, facial tension, and vocal patterns during press conferences. Confidence intervals, micro-expressions, and speech hesitation patterns signal unspoken policy uncertainty.",
      weight: "0.8×", color: "#C9A84C",
    },
    {
      id: 2, name: "NLP Sentiment", icon: "💬",
      how: "Scores every word in Fed speeches using a hawkish/dovish lexicon. Speaker-weighted: Chair counts 3×, Vice Chair 2×, Governors 1.5×. Tracks language drift across consecutive speeches.",
      weight: "1.2×", color: "#38A169",
    },
    {
      id: 3, name: "Historical Cycles", icon: "📚",
      how: "Matches current macro conditions against 9 historical FOMC cycles (1994, 1999, 2004, 2015, 2022 tightening; 2001, 2007, 2019, 2020 easing). Infers rate path by analogy.",
      weight: "0.9×", color: "#4A90D9",
    },
    {
      id: 4, name: "Taylor Rule", icon: "📐",
      how: "Calculates the neutral rate via r* = 2.5 + π + 0.5(π − 2.0) + 0.5(output gap). Compares the theoretical rate to the actual Fed Funds Rate to quantify policy restrictiveness.",
      weight: "1.1×", color: "#C9A84C",
    },
    {
      id: 5, name: "Dot Plot & Beige Book", icon: "🔭",
      how: "Decodes the FOMC's Summary of Economic Projections — median dot, dispersion, and trajectory. Cross-references Beige Book district conditions for regional divergence signals.",
      weight: "1.1×", color: "#9F7AEA",
    },
    {
      id: 6, name: "FOMC Minutes", icon: "📄",
      how: "Counts hawkish vs. dovish passages in the latest 3 meeting minutes. Tracks vote-indicator language: 'several members', 'a few participants', 'all members agreed'. Measures language drift between meetings.",
      weight: "1.3×", color: "#E53E3E",
    },
    {
      id: 7, name: "FRED Macro Data", icon: "📊",
      how: "Processes 10 hard data series from the Federal Reserve Economic Database: CPI, PCE, NFP, unemployment, 2Y/10Y yields, breakeven inflation, SOFR, and the yield curve spread.",
      weight: "1.4×", color: "#38A169",
    },
    {
      id: 8, name: "Political Economy", icon: "🏛",
      how: "Operates under a 'partial independence' framework. Monitors White House rhetoric, Congressional hearing pressure, Treasury coordination, and election-cycle dynamics that may constrain Fed decision-making.",
      weight: "0.9×", color: "#4A6080",
    },
    {
      id: 9, name: "Regional Fed Presidents", icon: "🗺",
      how: "Maps the current policy stance of all 12 Regional Fed Presidents. Tracks voting rotation, recent speeches, and dissent probability. A >3 hawk/dove imbalance among voters is a leading indicator.",
      weight: "1.0×", color: "#C9A84C",
    },
    {
      id: 10, name: "Market Consensus", icon: "🏦",
      how: "Synthesizes CME FedWatch implied probabilities and Wall Street bank rate targets. When market-implied path diverges from Fed guidance, this signals either a policy error or a credibility gap. Weight: 1.5× premium.",
      weight: "1.5×", color: "#4A90D9",
    },
  ],
  ko: [
    {
      id: 1, name: "행동 분석", icon: "👁",
      how: "기자회견에서 연준 의장의 신체 언어, 표정 긴장도, 발화 패턴을 분석합니다. 망설임, 미세 표정, 음성 패턴의 변화는 명시적 발언보다 앞선 정책 불확실성 신호입니다.",
      weight: "0.8×", color: "#C9A84C",
    },
    {
      id: 2, name: "NLP 감성", icon: "💬",
      how: "연준 연설의 모든 단어를 매파/비둘기 어휘 사전으로 점수화합니다. 화자 가중치: 의장 3×, 부의장 2×, 이사 1.5×. 연속 연설 간 언어 변화 추이를 추적합니다.",
      weight: "1.2×", color: "#38A169",
    },
    {
      id: 3, name: "역사적 사이클", icon: "📚",
      how: "현재 거시경제 조건을 9개 역사적 FOMC 사이클과 매칭합니다 (1994, 1999, 2004, 2015, 2022 긴축; 2001, 2007, 2019, 2020 완화). 유사 사이클 분석으로 금리 경로를 추론합니다.",
      weight: "0.9×", color: "#4A90D9",
    },
    {
      id: 4, name: "테일러 준칙", icon: "📐",
      how: "테일러 준칙으로 중립금리를 계산합니다: r* = 2.5 + π + 0.5(π − 2.0) + 0.5(산출 갭). 이론값 대비 실제 기준금리를 비교해 정책 제약 정도를 수치화합니다.",
      weight: "1.1×", color: "#C9A84C",
    },
    {
      id: 5, name: "점도표 & 베이지북", icon: "🔭",
      how: "FOMC 경제전망보고서(SEP)의 점도표 중앙값, 분산, 경로를 해독합니다. 베이지북 지역별 경기 여건과 교차 분석해 지역 편차 신호를 포착합니다.",
      weight: "1.1×", color: "#9F7AEA",
    },
    {
      id: 6, name: "FOMC 의사록", icon: "📄",
      how: "최근 3회 FOMC 의사록에서 매파/비둘기 문구를 계수화합니다. '여러 위원', '일부 참석자', '모든 위원 동의' 등 투표 신호 언어를 추적하고 회의 간 언어 변화를 측정합니다.",
      weight: "1.3×", color: "#E53E3E",
    },
    {
      id: 7, name: "거시경제 데이터", icon: "📊",
      how: "FRED API에서 10개 시계열을 처리합니다: CPI, PCE, 비농업취업자수, 실업률, 2Y/10Y 금리, 브레이크이븐 인플레이션, SOFR, 수익률 곡선 스프레드.",
      weight: "1.4×", color: "#38A169",
    },
    {
      id: 8, name: "정치경제", icon: "🏛",
      how: "'부분적·제약된 독립성' 프레임워크로 운영됩니다. 백악관 발언, 의회 청문회 압력, 재무부 조율 신호, 선거 주기 역학을 모니터링합니다.",
      weight: "0.9×", color: "#4A6080",
    },
    {
      id: 9, name: "지역 연준", icon: "🗺",
      how: "12개 지역 연준 총재의 현재 정책 기조를 매핑합니다. 투표 로테이션, 최근 연설, 반대 투표 확률을 추적합니다. 현 투표권자 중 매파/비둘기 불균형 3명 이상은 선행 지표입니다.",
      weight: "1.0×", color: "#C9A84C",
    },
    {
      id: 10, name: "시장 컨센서스", icon: "🏦",
      how: "CME FedWatch 내재 확률과 월가 은행 금리 전망을 종합합니다. 시장 내재 경로와 연준 가이던스의 괴리는 정책 오류 또는 신뢰 격차 신호입니다. 가중치 1.5× 프리미엄.",
      weight: "1.5×", color: "#4A90D9",
    },
  ],
};

export default function AnalysisMethodPanel() {
  const { lang, T } = useLang();
  const descs = AGENT_DESCRIPTIONS[lang];

  return (
    <div className="card">
      <p className="text-xs text-[var(--color-text-muted)] uppercase tracking-widest mb-5">
        {lang === "en" ? "How The Forecast Is Built — 21-Agent Architecture" : "예측 생성 방법 — 21에이전트 아키텍처"}
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {descs.map(d => (
          <div key={d.id} className="rounded-lg p-3.5" style={{ background: "var(--color-navy-700)", border: `1px solid ${d.color}22` }}>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-base">{d.icon}</span>
              <span className="text-xs font-semibold" style={{ color: d.color }}>
                {d.id}. {d.name}
              </span>
              <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded"
                style={{ background: `${d.color}22`, color: d.color }}>
                {d.weight}
              </span>
            </div>
            <p className="text-xs text-[var(--color-text-muted)] leading-relaxed">{d.how}</p>
          </div>
        ))}
      </div>

      {/* Aggregation explanation */}
      <div className="mt-4 p-4 rounded-lg" style={{ background: "var(--color-navy-700)", border: "1px solid #C9A84C33" }}>
        <p className="text-xs font-semibold text-[var(--color-gold)] mb-2">
          {lang === "en" ? "⚡ Aggregation & Stabilization Logic" : "⚡ 집계 및 안정화 로직"}
        </p>
        <p className="text-xs text-[var(--color-text-muted)] leading-relaxed">
          {lang === "en"
            ? "Each agent outputs, for every FOMC meeting, a cumulative rate change (bps) and its own probability that the call is exactly right, with the market-implied forward path injected as a shared anchor. The Chief Orchestrator turns these into one probability distribution over 25 bp rate levels per meeting (each agent's vote is weighted by agent weight × confidence² and spread more narrowly the more confident it is). The published call is read directly off that distribution: the direction is the largest of P(cut) / P(hold) / P(hike), the level is the most likely 25 bp state in that direction, and the percentage shown is that direction's probability — so the headline and the probability bar always agree. To avoid flip-flopping, a standing call is only replaced when a rival scenario leads by at least 8 percentage points."
            : "각 에이전트는 FOMC 회의마다 누적 금리 변화(bps)와, 그 예측이 정확히 맞을 것이라고 스스로 보는 확률을 출력하며, 시장내재 선도 경로가 공통 앵커로 주입됩니다. 수석 오케스트레이터는 이를 회의별로 25bp 금리 수준에 대한 하나의 확률분포로 합칩니다(각 에이전트의 표는 에이전트 가중치 × 신뢰도²로 가중되고, 신뢰도가 높을수록 한 수준에 좁게 집중됩니다). 발행 예측은 이 분포에서 직접 읽습니다: 방향은 인하/동결/인상 확률 중 가장 큰 것, 수준은 그 방향 안에서 확률이 가장 높은 25bp 상태, 표시되는 퍼센트는 그 방향의 확률입니다. 그래서 헤드라인 예측과 확률 막대가 항상 일치합니다. 잦은 번복을 막기 위해, 기존 예측은 경쟁 시나리오가 확률로 8%p 이상 앞설 때만 교체됩니다."
          }
        </p>
      </div>
    </div>
  );
}
