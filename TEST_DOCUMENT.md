# Markdown to Redmine Textile Converter 프로젝트

## 프로젝트 개요

이 프로젝트는 **Markdown** 형식의 문서를 **Redmine Textile** 형식으로 변환하는 웹 애플리케이션입니다. Next.js와 TypeScript를 사용하여 구현되었습니다.

## 프로젝트 구조

### 디렉토리 구조

```
my-app/
├── app/                    # Next.js App Router 디렉토리
│   ├── layout.tsx         # 루트 레이아웃 컴포넌트
│   ├── page.tsx           # 메인 페이지 컴포넌트
│   └── globals.css        # 전역 스타일
├── utils/                  # 유틸리티 함수
│   └── markdownToTextile.ts  # 변환 로직
├── public/                 # 정적 파일
├── package.json           # 프로젝트 의존성 및 스크립트
└── tsconfig.json          # TypeScript 설정
```

### 주요 파일 설명

#### `app/page.tsx`
- 메인 UI 컴포넌트
- Markdown 입력 영역과 Textile 출력 영역 제공
- `useState`를 사용한 상태 관리
- 변환 및 복사 기능 구현

#### `utils/markdownToTextile.ts`
- 핵심 변환 로직이 포함된 유틸리티 함수
- `markdownToTextile()` 함수로 변환 수행

## 기술 스택

### 프론트엔드
- **Next.js 16.0.1** - React 프레임워크
- **React 19.2.0** - UI 라이브러리
- **TypeScript** - 타입 안정성
- **Tailwind CSS** - 스타일링

### 개발 도구
- **ESLint** - 코드 품질 관리
- **pnpm** - 패키지 관리자

## 애플리케이션 흐름

### 1. 사용자 입력 단계
- 사용자가 좌측 텍스트 영역에 Markdown 문서를 입력
- 입력된 내용은 `markdown` state에 저장됨

### 2. 변환 처리 단계
- "변환하기" 버튼 클릭 시 `handleConvert()` 함수 실행
- `markdownToTextile()` 함수가 호출되어 변환 수행
- 변환된 결과가 `textile` state에 저장됨

### 3. 결과 출력 단계
- 우측 텍스트 영역에 Textile 형식으로 표시
- "복사" 버튼을 통해 클립보드에 복사 가능

## 변환 규칙

### 헤더 변환
- `# 제목` → `h1. 제목`
- `## 제목` → `h2. 제목`
- `### 제목` → `h3. 제목`
- `#### 제목` → `h4. 제목`
- `##### 제목` → `h5. 제목`
- `###### 제목` → `h6. 제목`

### 리스트 변환

#### 순서 없는 리스트
- `- 항목` → `* 항목`
- `  - 하위 항목` → `** 하위 항목`
- `    - 하위 하위 항목` → `*** 하위 하위 항목`

#### 순서 있는 리스트
- `1. 항목` → `# 항목`
- `  1. 하위 항목` → `## 하위 항목`
- `    1. 하위 하위 항목` → `### 하위 하위 항목`

### 코드 블록 변환
- 인라인 코드: `` `코드` `` → `@코드@`
- 코드 블록:
```typescript
function example() {
  return "Hello World";
}
```
→
```
bc. function example() {
  return "Hello World";
}
```

## 구현 세부사항

### 변환 함수의 처리 순서

1. 코드 블록 처리 (```로 감싸진 부분)
2. 인라인 코드 처리 (`로 감싸진 부분)
3. 헤더 변환 (h6부터 h1까지 역순으로 처리)
4. 순서 없는 리스트 변환
5. 순서 있는 리스트 변환
6. 불필요한 빈 줄 정리

### 상태 관리
- `useState` 훅을 사용한 간단한 상태 관리
- 입력과 출력을 별도의 state로 분리

### UI/UX 특징
- 반응형 디자인 (모바일/데스크톱 지원)
- 다크 모드 지원
- 실시간 변환 가능
- 클립보드 복사 기능

## 실행 방법

### 개발 서버 실행
```bash
npm run dev
```

### 프로덕션 빌드
```bash
npm run build
npm start
```

### 코드 린팅
```bash
npm run lint
```

## 향후 개선 사항

### 추가 변환 기능
- 표(Table) 변환
- 링크 변환
- 이미지 변환
- 강조(볼드/이탤릭) 변환

### 기능 개선
- 실시간 자동 변환 옵션
- 변환 히스토리 저장
- 파일 업로드/다운로드 기능
- 변환 전/후 비교 뷰

## 참고 자료

- [Next.js 공식 문서](https://nextjs.org/docs)
- [Redmine Textile 문법](https://www.redmine.org/projects/redmine/wiki/RedmineTextFormattingTextile)
- [Markdown 문법 가이드](https://www.markdownguide.org/)

## 라이선스

이 프로젝트는 개인 프로젝트입니다.

