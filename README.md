# ilsan-anitok

일산애니톡 만화애니학원 랜딩페이지 (정적 사이트)

## 빌드

`index.html` 은 `bundle/index.html`(원본 한 파일)에서 만든다. 손으로 고치지 말고 빌드를 돌린다.

    node build.js bundle/index.html .

## 1분 진로 테스트 `/test/`

`test/index.html` 한 파일짜리 정적 페이지다(빌드 없음). 문항과 결과 문구는 파일 아래
`QUESTIONS` · `CLASSES` · `TYPES` 배열에 있다. 반 이름이나 커리큘럼이 바뀌면 여기를 고친다.
글꼴은 `fonts/pretendard.css` 를 따로 링크한다(index.html 은 같은 규칙을 인라인으로 갖고 있다).

## 그림 1장 무료 첨삭

홈페이지 `#feedback` 칸. 보내는 창구는 문자(`sms:0319943134`)와 전화뿐이고, 주소는
`build.js` 의 `FEEDBACK` 상수에 있다. 카카오톡 채널이 생기면 `FEEDBACK.kakao` 에 주소를
넣는 것만으로 카톡 버튼이 함께 나간다(비워 두면 나가지 않는다).

## IndexNow

`b963b5ff0b5c4ac3e5df42e08ee4d162.txt` 는 IndexNow 확인 키다(네이버 서치어드바이저 · Bing). 지우지 말 것.
새 글을 올린 뒤 주소마다 아래 주소를 한 번 열면 수집을 요청한다.

    https://searchadvisor.naver.com/indexnow?url=<글 주소>&key=b963b5ff0b5c4ac3e5df42e08ee4d162
    https://api.indexnow.org/indexnow?url=<글 주소>&key=b963b5ff0b5c4ac3e5df42e08ee4d162
