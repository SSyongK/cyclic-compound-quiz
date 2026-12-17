# Cyclic Compound Quiz

유기화학 고리 화합물(Cyclic Compounds)의 **구조 ↔ 관용명(Common Name)** 암기를 위한 인터랙티브 웹 퀴즈입니다.

## 주요 기능

- **3가지 퀴즈 모드**
  - **구조 → 이름**: 2D 화학 구조를 보고 4지선다에서 관용명 고르기 (숫자키 `1–4` 지원)
  - **이름 → 구조**: 관용명을 보고 4지선다에서 알맞은 2D 구조 고르기
  - **이름 직접 입력**: 구조를 보고 영문명·한글명·약어(`THF`, `GBL` 등) 직접 입력
- **카테고리별 학습 & 필터** (78종 수록)
  - 5원자 헤테로고리 (Pyrrole, Furan, Thiophene, Imidazole, THF 등)
  - 6원자 헤테로고리 (Pyridine, Pyrimidine, Piperidine, Morpholine 등)
  - 융합 헤테로고리 (Indole, Quinoline, Purine, Coumarin 등)
  - 치환 벤젠 관용명 (Toluene, Phenol, Aniline, Anisole, Styrene 등)
  - 다환 및 다리결합 고리 (Naphthalene, Anthracene, Norbornane, Adamantane 등)
  - 지환족·락탐·락톤·특수 고리 (β-Lactam, γ-Butyrolactone, ε-Caprolactam, 18-Crown-6 등)
- **오답 노트 & 도감(Reference) 모드**
  - 틀린 문제는 `localStorage`에 자동 저장되어 오답만 모아 다시 풀 수 있습니다.
  - 도감 탭에서 검색, 카테고리 필터, 이름 가리기(플래시카드) 기능을 제공합니다.

## 로컬 실행

```bash
npm install
npm test
npm run dev
```
