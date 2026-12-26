# 🧱 글자 부수기 (Type Smash)

내가 적은 말이 나무, 유리, 돌, 젤리 글자 탑으로 세워지고, 쇠공과 폭죽과 자석으로 획 하나하나를 무너뜨리는 물리 퍼즐 게임입니다. 획을 떼면 토끼가 도끼로 바뀝니다. API 키 없이 끝까지 할 수 있습니다.

**바로 플레이:** https://djai32521.github.io/Type_Smash/
**데모 모드(AI 기능을 사전 준비된 예시로 체험):** https://djai32521.github.io/Type_Smash/?demo

![글자 부수기 게임 화면](docs/game_ko.png)

## 주요 기능

| 기능 | 설명 |
|---|---|
| 🧱 획마다 무게가 있는 글자 | 글자는 그림이 아니라 획을 이어 붙인 물건입니다. 세게 맞으면 이음매가 끊어지고, 떨어진 획이 다른 글자를 또 무너뜨립니다 |
| 🔨 도구 일곱 가지 | 쇠공, 저울추, 폭죽, 자석, 실톱, 바람, 뒤집기. 단계마다 쓸 수 있는 도구와 개수가 정해져 있습니다 |
| 🔤 읽는 퍼즐 | 획을 떼면 글자를 다시 읽습니다. 토끼 → 도끼, 유리요리 → 우리오리, 남 → 님. 찾은 짝은 도감 16칸에 모입니다 |
| 🏗️ 열네 개의 탑 | 모두 떨어뜨리기, 금 글자 지키기, 차례대로 부수기, 움직이는 받침대, 위로 떨어지기. 단계마다 별 세 개, 마지막에 결말이 있습니다 |
| ✏️ 내 말 부수기 | 한글(모든 글자와 낱자모), 영어 대문자, 숫자를 24자까지 직접 적어 여섯 재질로 세웁니다 |
| 📅 오늘의 글자 · 무한 철거 | 날마다 바뀌는 탑, 그리고 남은 도구를 들고 다음 탑으로 가는 도전 |
| 🤖 글자 공장과 해설자 | 키가 있으면 Gemini가 기분에 맞는 부술 말과 재질을 골라 주고, 무너진 모습을 보고 한 줄 해설을 합니다 |
| 📱 PC와 휴대폰 | 마우스, 터치, 키보드. 화질 자동 조절, 화면 흔들림과 느린 화면 끄기 |

## 플레이 방법

1. 도구를 고릅니다.
2. 탑에서 때릴 곳을 누르고, 날아갈 쪽으로 끕니다. (저울추와 폭죽은 누르기만)
3. **부수기!** 를 누릅니다.

| 도구 | 하는 일 | 조준 |
|---|---|---|
| 쇠공 | 허리를 때려 위층을 무너뜨린다 | 누르고 끌기 |
| 저울추 | 위에서 떨어져 짓누른다 | 누르기 |
| 폭죽 | 가까운 획부터 사방으로 날린다 | 누르기 |
| 자석 | 획 하나를 뽑는다 | 획을 누르고 끌기 |
| 실톱 | 힘을 주지 않고 이음매만 끊는다 | 흰 점을 가로질러 긋기 |
| 바람 | 가볍고 미끄러운 글자를 민다 | 높이를 누르고 옆으로 |
| 뒤집기 | 1초 남짓 위아래가 바뀐다 | 바로 부수기 |

키보드: `1`~`7` 도구 · 방향키 조준 · `Q` `E` 방향 돌리기 · `Space` 부수기 · `R` 다시 · `Esc` 처음으로

## 어떻게 무너지나

- **글자:** 획 하나는 볼록 다각형입니다. 한글 11,172자를 자모 규칙으로 조합하고, 모든 획이 볼록한지 확인했습니다.
- **물리:** 이 게임을 위해 만든 2D 강체 물리입니다. 1/60초를 넷으로 나눠 계산하고, 이음매가 받은 충격이 재질의 강도를 넘으면 끊습니다. 화면만 입체이고 움직임은 평면에서 계산합니다.
- **같은 조준, 같은 결과:** 우연을 쓰지 않아 같은 순간에 같은 조준을 하면 결과가 같습니다. 열네 단계의 풀이를 스크립트로 두 번씩 돌려 확인했습니다. 움직이는 받침대 단계는 누르는 때에 따라 달라집니다.
- **읽기:** 붙어 있는 획의 구성으로 글자를 다시 판정합니다.
- **화면:** WebGL2로 획을 두껍게 밀어내 그리고, 나뭇결과 유리 같은 재질은 셰이더로 만듭니다. 외부 라이브러리와 그림 파일은 없습니다.
- 조각 수에 상한이 있고, 느린 기기에서는 해상도와 조각 수를 낮춥니다.

## Gemini API 키 (선택)

[Google AI Studio](https://aistudio.google.com/apikey)에서 키를 만들어 앱의 **API 키** 창에 붙여 넣습니다. 키는 이 브라우저의 localStorage에만 저장되고 Google Gemini API로만 전송됩니다. 기본 모델은 `gemini-4-neon`이며 창에서 바꿀 수 있습니다. 글자 공장은 적은 글을, 해설자는 무너진 화면 그림을 전송합니다. 그 밖에 적은 말은 기기 밖으로 나가지 않습니다.

## 로컬 실행

```bash
git clone https://github.com/djai32521/Type_Smash.git
cd Type_Smash
npx serve .        # 또는 python -m http.server 8080
```

## 파일 구조

```
index.html   화면 구조와 메타 정보
glyph.js     획으로 만든 글꼴, 획을 뗀 뒤 다시 읽기
physics.js   2D 강체 물리
world.js     탑 세우기, 이음매와 부서짐, 도구, 목표 판정
stages.js    열네 단계, 오늘의 글자와 무한 철거, 도감, 예시 답변
render.js    WebGL2 렌더러와 재질 셰이더
sound.js     WebAudio 합성(부딪힘, 갈라짐, 폭죽)
app.js       화면 흐름, 조준, 느린 화면, 도감, 글자 공장과 해설자
core.js      공통: 언어, Gemini REST 호출, 키 대화상자, 음량
i18n.js      한국어/영어 문구
```

## 라이선스

MIT. 외부 라이브러리는 없고, 제목 글꼴 Black Han Sans(SIL OFL)만 Google Fonts에서 불러옵니다.

---

**Type Smash** is a physics puzzle about knocking down words. Type anything and it is built as a tower of wood, glass, stone, ice or jelly letters in which every stroke is a separate weighted piece held by breakable joints. Bring it down with a wrecking ball, weight, firecracker, magnet, saw, wind or reversed gravity. Fourteen towers mix demolition with Korean reading puzzles: remove one stroke from 토끼 (rabbit) and it reads 도끼 (axe). There is also a daily tower, an endless run and free play. The rigid-body physics, stroke font and WebGL2 renderer are written from scratch with no libraries. Works without an API key; with one, Gemini suggests words to smash and comments on the rubble. Korean and English.
