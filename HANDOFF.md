# 일해용전담 앱 — 인수인계 문서

새 PC에서 이 파일을 기점으로 작업을 이어받으세요.

---

## 1. 프로젝트 개요

Google Apps Script(GAS) + HTML/JS/CSS 구성의 **학교 교사용 수업 관리 앱**.  
- 탭: **시간표 / 진도표 / 수업일지 / 출석부**  
- GAS가 백엔드(구글 시트 읽기·쓰기), `index.html` + `app.js` + `style.css`가 프론트엔드.  
- 배포는 GAS 웹앱으로 하고, `gas_updater.js`로 로컬에서 자동 push.

---

## 2. 주요 파일

| 파일 | 역할 |
|---|---|
| `apps_script.gs` | GAS 서버 코드 (구글 시트 I/O) |
| `app.js` | 프론트엔드 로직 |
| `index.html` | UI 구조 |
| `style.css` | 스타일 |
| `gas_updater.js` | 로컬→GAS 자동 배포 스크립트 (OAuth2) |
| `.gas_token.json` | OAuth 토큰 (gitignore, 새 PC에서 재발급 필요) |

---

## 3. 현재 라이브 버전

**v.14** (2026-12-01) · GAS 배포 버전 **99**

GAS 웹앱 URL:
```
https://script.google.com/macros/s/AKfycbzPWXe-TSitNMmsRWjE3SL17zlmD5PupMXY1XqFLi8MDenHAthVM8nW-_iddkf5aWUJ/exec
```
(`app.js`의 `GAS_URL` 상수 · GAS 프로젝트 이름 `일해용전담` · 2026-12-01 옛 배포는 모두 보관처리하고 이 배포 하나만 남김)

GAS Script ID (gas_updater.js 배포 대상):
```
1BIrbPF1RrB2ooETDnQIJ1gWqk_boShtUqO2PECq3WtFsHA-soz95icto
```

---

## 4. 새 PC 초기 설정

```bash
# 1. 의존성 설치
npm install

# 2. GAS 배포 실행 (첫 실행 시 브라우저 OAuth 인증 팝업 뜸)
node gas_updater.js
```

`.gas_token.json`은 보안상 git에 포함되지 않아 새 PC에서 브라우저 승인 1회 필요.

---

## 5. 배포 방법

> ⚠️ 2026-12 현재 이 저장소에는 `gas_updater.js`가 없고 토큰도 없습니다. 아래 **브라우저 방법**으로 배포합니다.
>
> 1. script.google.com 에서 프로젝트 **일해용전담**을 엽니다.
> 2. `Code.gs` 내용을 이 저장소의 `apps_script.gs`로 통째로 바꾸고 저장합니다. 그 전에 편집기 코드가 git 최신본과 같은지 먼저 비교하세요(다른 곳에서 고친 걸 덮어쓰지 않게).
> 3. **배포 → 배포 관리**에서 배포 ID가 `AKfycbzPWXe…`인 항목을 고르고, 연필 → 버전 **새 버전** → 배포. (진행 중인 배포는 이것 하나뿐)
> 4. 편집기에서 함수를 실행하지 마세요. 배포만 하면 됩니다.

예전 방법(gas_updater.js가 있을 때):

```bash
node gas_updater.js
```

- `apps_script.gs` 내용을 GAS 프로젝트에 업로드하고 새 배포 버전을 생성함.  
- 완료 후 응답에 버전명(예: v47) 반드시 명시.  
- 앱 URL은 변경되지 않음(기존 URL 그대로 사용).

---

## 6. 2026-12-01 변경 (v.13→v.14, GAS 96~99)

- 헤더 🎲 모둠뽑기 옆에 **수업자료용** 바로가기(📚, https://sshh-sh.github.io/sueopjaryo/)
- 진도표 위 **개념아이콘**이 이제 진도표 K~N열이 아니라 **`수업자료` 탭**(gid 1635305994, 수업자료용 앱의 원본)과 **`수업자료_설정` 탭의 대주제 아이콘**을 읽음 → 수업자료용과 같은 순서·아이콘·색. 수업자료 탭이 없으면 예전처럼 K~N(`loadConceptLinksOld`)
- 옛 관피타(KAO) 코드 삭제(관피타는 2026-10-19부터 전용 GAS 사용). GAS 프로젝트 이름 `구글시트연동(관피타출첵,일해용전담)` → **`일해용전담`**
- 옛 GAS 배포 19개 보관처리 → 배포는 `AKfycbzPWXe…` 하나만

## 6-1. 수정 대기 중인 버그 / 기능

없음.

> v50~v86 사이 주요 변경: 시간표 4구역 신양식, 진도표 구글시트 연동, 시수계산표 신형 레이아웃(주당/17주/실제수업/시수체크), 학사일정(학기 시작·종료·방학) UI, 전체시간표 컬럼 리사이즈 버그 다수 재수정, 개념아이콘 자동배정, 오늘수업 카드가 전체시간표 우선 참조하도록 변경.

---

## 7. 보안 참고

`gas_updater.js` 15~16번 줄에 OAuth 클라이언트 시크릿이 하드코딩되어 공개 저장소에 노출되어 있습니다.  
설치형 앱 특성상 즉각적인 위험은 낮지만 인지해두세요.  
민감하다면 환경변수로 분리하거나 `.env`로 이동 권장.

---

## 8. 최근 커밋 히스토리 (참고)

```
v46 - fix: 시간표 셀 텍스트 서식 적용 + 행사 시트 반영
v45 - feat: 시트 양식 만들기·전체시간표 생성 버튼 제거, 구글 시트 커스텀 메뉴 추가
v44 - feat: 전체시간표 구글시트 자동 생성 기능 추가
v41 - feat: 진도표 K~N열 개념링크 헤더 추가
v40 - feat: 진도표 개념 아이콘 바 + 컬럼 재정렬 + 다중 링크 버그 수정
```

---

## 9. Claude 메모리 참고

이 PC의 메모리는 `C:\Users\user\.claude\projects\...\memory\`에 있으며 자동으로 동기화되지 않습니다.  
주요 내용은 이 HANDOFF.md에 모두 담겨 있습니다.
