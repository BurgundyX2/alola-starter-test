# 나와 닮은 알로라 스타팅 포켓몬은?

Teachable Machine 이미지 분류 모델을 활용해 사용자가 선택한 사진을 분석하고, 냐오불·나몰빼미·누리공 중 가장 높은 확률로 예측된 포켓몬을 보여주는 웹앱입니다.

## 주요 기능
- 이미지 파일 선택 및 미리보기
- Teachable Machine 모델을 이용한 이미지 분류
- 가장 높은 예측 결과와 클래스별 예측 확률 표시
- 다시 테스트하기 기능

## 사용한 AI 모델
- 도구: Google Teachable Machine
- 모델 형식: TensorFlow.js 이미지 모델
- 모델 URL: https://teachablemachine.withgoogle.com/models/Py0EZttkj/
- 클래스:
  1. 냐오불
  2. 나몰빼미
  3. 누리공

## 실행 방법
1. `index.html`, `style.css`, `script.js` 파일을 같은 폴더에 둡니다.
2. 인터넷에 연결된 상태에서 `index.html`을 브라우저로 엽니다.
3. 사진을 선택하고 `AI 분석하기` 버튼을 누릅니다.

GitHub Pages로 배포할 때는 저장소의 Settings → Pages에서 배포 소스를 설정하고, 배포가 완료된 URL로 접속합니다.

## AI 및 개발 도구 활용
- Teachable Machine으로 이미지 분류 모델을 학습했습니다.
- ChatGPT의 도움을 받아 HTML 화면 구조, CSS 디자인, JavaScript 모델 연동 및 이벤트 처리 코드를 작성·점검했습니다.
- 모델 예측값 중 확률이 가장 높은 클래스를 최종 결과로 표시하도록 구현했습니다.

## 참고 및 유의사항
- TensorFlow.js와 Teachable Machine 라이브러리를 CDN으로 불러오므로 인터넷 연결이 필요합니다.
- 사진은 브라우저에서 모델 추론에 사용하며 별도의 업로드 서버 기능은 구현하지 않았습니다.
- 예측 확률은 모델의 출력값이며 실제 성격이나 외모의 유사도를 객관적으로 측정하는 값은 아닙니다.
- 본 프로젝트는 개인 학습 및 과제 시연을 위한 비공식 팬 프로젝트입니다.
