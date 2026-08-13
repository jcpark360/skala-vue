# SKALA Vue Weather Lab

Vue 3 강의의 단계별 날씨 과제와 실제 외부 API 기반 대시보드, 러닝 시간 추천 기능을 하나의 프로젝트로 구성한 종합 실습 결과물입니다.

## 주요 기능

- 과제 1: `v-for`, `v-if`, 한글 입력, 이벤트 수식어를 활용한 날씨 Mockup
- 과제 2: Composition API의 `ref`, `computed`, `watch`, `watchEffect`를 활용한 도시 검색
- 과제 3: Props, Emits, Slot을 활용한 날씨 컴포넌트 분리
- Vue Router 기반 메인·상세·소개·러닝 추천·404 페이지
- Pinia 기반 섭씨/화씨 전환과 라이트/다크 테마 저장
- OpenWeatherMap 현재 날씨 및 24시간 예보
- Open-Meteo 대기질, 자외선 및 시간별 예보
- 기온·습도·구름·자외선을 반영한 규칙 기반 러닝 시간 추천
- Element Plus 기반 반응형 UI와 로딩·오류·빈 결과 상태

## 지원 도시와 러닝 코스

| 지역 | 날씨 조회 | 대표 러닝 코스 |
|---|---:|---|
| 서울 | O | 여의도한강공원 |
| 수원 | O | 광교호수공원 |
| 부산 | O | 해운대해수욕장 |
| 울산 | O | 일산해수욕장, 울산도서관 앞 여천천 산책로 |
| 용인 | O | 단국대학교 대운동장 |

러닝 추천은 현재 한국 시간부터 23시 출발까지 보여 주며, 마지막 출발은 자정의 날씨까지 포함해 평가합니다. OpenAI API는 사용하지 않으며 모든 추천 문장은 비용 없는 규칙 기반으로 생성됩니다.

## 사용 기술

- Vue 3, Vite
- Vue Router, Pinia
- Axios
- Element Plus, Element Plus Icons
- OpenWeatherMap API
- Open-Meteo Air Quality / Forecast API
- Node.js Test Runner
- ESLint, eslint-plugin-vue

## 실행 준비

Node.js `20.19 이상` 또는 `22.12 이상`이 필요합니다.

```bash
npm install
cp .env.example .env.local
```

`.env.local`에 OpenWeatherMap에서 발급한 키를 입력합니다.

```env
VITE_OPENWEATHER_API_KEY=실제_OpenWeatherMap_API_키
```

`.env.local`은 Git에서 제외합니다. 공개 URL만 담은 `.env.staging`, `.env.production`과
`.env.example`은 Code Challenge 및 실행 예시로 관리합니다.

## 실행 명령

```bash
# 개발 서버
npm run dev

# ESLint 검사
npm run lint

# Code Challenge 파일 Prettier 포맷
npm run format

# 규칙 기반 추천 테스트
npm test

# staging / production 환경별 빌드
npm run build:staging
npm run build:production

# 프로덕션 빌드
npm run build

# 빌드 결과 로컬 확인
npm run preview

# lint + test + build 일괄 검사
npm run check
```

## 화면 구성

| 경로 | 화면 |
|---|---|
| `/` | 실시간 날씨 대시보드 |
| `/?exercise=exercise1` | 과제 1 Weather Mockup |
| `/?exercise=exercise2` | 과제 2 Weather Composition |
| `/?exercise=exercise3` | 과제 3 Weather Component |
| `/weather/:cityId` | 도시별 현재 날씨·24시간 예보·대기질 상세 |
| `/running` | 코스별 최적 러닝 시간과 시간대 순위 |
| `/info` | 서비스 소개 |
| 그 외 경로 | Catch-all 404 화면 |

라우트 컴포넌트는 동적 import를 사용해 지연 로딩합니다.

## PracticeApp Code Challenge

`src/App.vue`의 `MODE`를 `practice`로 설정하면 기존 강의 예제 아래에서 다음 실습을
직접 실행할 수 있습니다.

| 교재 페이지 | 구현 내용 |
|---|---|
| 193 | Pinia Counter Store의 state, getter, increment/decrement/reset action |
| 211 | OpenWeatherMap 현재 날씨 조회와 JSONPlaceholder GET/POST/PATCH/DELETE |
| 228–230 | Element Plus 회원가입 검증, 상품 수량·평점, 삭제 확인·진행률 |
| 274–277 | ESLint `eqeqeq`, Prettier, 환경별 URL, staging/production/default build |

## Hands-on 요구사항 반영

| Hands-on | 적용 내용 |
|---|---|
| Project Scaffolding | Vite 개발 서버, HMR, Vue Devtools |
| Weather Mockup | 배열·조건 렌더링, 한글 입력, 카드/상세 이벤트, 추가 도시 |
| Weather Composition | 반응형 상태, 검색 computed, watch/watchEffect, 검색 통계 상태 |
| Weather Component | 부모 데이터, 공통 Slot 카드, SearchBar/WeatherCard Props·Emits |
| Weather Router | 지연 로딩, 동적 경로, RouterLink/RouterView, Catch-all, 추가 View |
| Weather Store | 단위 state/getter/action, 추가 테마 state/action 및 localStorage |
| Weather Axios | 현재 날씨, 5일/3시간 예보, Open-Meteo 대기질·자외선 |
| Weather UI Library | Element Plus 컴포넌트와 아이콘 전역 적용 |
| Weather Refinement | 반응형 디자인, 테마, 그래프, 오류 처리, README |
| Weather Deployment | ESLint, 환경변수 보호, Vite 빌드, Vercel SPA 설정 |

## 과제별 구현 내용과 학습 정리

### 과제 1 - Weather Mockup

#### 과제 목표

Vue의 기본 반응형 상태, 목록 렌더링, 조건부 렌더링과 이벤트 처리를 이용해 정적인 날씨 화면을 사용자와 상호작용할 수 있는 대시보드로 발전시키는 과제입니다.

#### 구현사항

- 서울, 수원, 부산, 울산, 용인의 Mock 날씨 데이터를 반응형 배열로 구성했습니다.
- `v-for`와 `:key`를 사용해 도시 수만큼 날씨 카드를 반복 출력했습니다.
- 기온이 25°C 이상이면 `더움`, 미만이면 `선선함` 라벨을 조건부로 표시했습니다.
- 한글 도시 검색어를 `:value`와 `@input`으로 입력받아 화면에 즉시 출력했습니다.
- 카드 클릭 시 선택한 도시를 상태바에 표시했습니다.
- 상세보기 버튼에는 `.stop` 수식어를 적용해 카드 클릭 이벤트로 전파되지 않게 했습니다.
- 상세보기에서는 도시명, 기온, 날씨 상태를 `window.alert`로 보여 줍니다.

#### 실행 화면에서 할 수 있는 것

- 서울, 수원, 부산, 울산, 용인의 Mock 날씨 카드 보기
- 검색창에 한글 도시 이름을 입력하고 입력값 확인하기
- 날씨 카드를 클릭해 선택된 도시 확인하기
- 상세보기 버튼을 눌러 도시명·온도·날씨 상태 확인하기
- 25°C를 기준으로 `더움` 또는 `선선함` 표시 확인하기

#### 사용한 Vue 기능

| 기능 | 코드 예시 | 하는 일 |
|---|---|---|
| `ref` | `ref('')` | 변경되는 값을 반응형 상태로 저장합니다. |
| `v-for` | `v-for="item in weatherList"` | 도시 목록만큼 카드를 반복 생성합니다. |
| `:key` | `:key="item.id"` | 각 카드를 고유하게 식별합니다. |
| `v-if` | `v-if="item.temp >= 25"` | 온도 조건에 맞는 라벨만 표시합니다. |
| `@click` | `@click="..."` | 카드나 버튼 클릭 시 동작을 실행합니다. |
| `@input` | `@input="..."` | 입력할 때마다 검색어 상태를 변경합니다. |
| `{{ }}` | `{{ item.name }}` | JavaScript 값을 화면에 출력합니다. |
| `.stop` | `@click.stop` | 버튼 클릭이 카드 클릭으로 전파되지 않게 합니다. |

#### 핵심 코드

도시 데이터는 하나의 배열로 관리하고 `v-for`가 배열의 각 항목을 날씨 카드로 변환합니다.

```js
const weatherList = ref([
  { id: 'city_01', name: '서울', temp: 28, status: '맑음' },
  { id: 'city_02', name: '수원', temp: 24, status: '비' },
  { id: 'city_03', name: '부산', temp: 26, status: '구름' },
  { id: 'city_04', name: '울산', temp: 25, status: '맑음' },
  { id: 'city_05', name: '용인', temp: 23, status: '구름' },
])
```

상세보기 버튼에는 도시명, 온도와 날씨 상태를 모두 전달합니다.

```js
const showDetail = (cityName, temp, status) => {
  window.alert(`${cityName}은 현재 ${temp}°C이고 [${status}] 상태입니다.`)
}
```

```vue
<button @click.stop="showDetail(item.name, item.temp, item.status)">
  상세보기
</button>
```

#### 추가 구현한 내용

- 기본 도시 세 곳에 울산과 용인을 추가했습니다.
- 카드 클릭 결과를 별도의 상태바에서 확인할 수 있게 했습니다.
- 상세보기 알림에 날씨 상태뿐 아니라 온도도 함께 표시했습니다.
- 버튼의 `.stop` 동작을 직접 확인할 수 있도록 카드 선택과 상세보기 이벤트를 분리했습니다.

#### 개념정리

- `ref`는 값이 변경될 때 화면도 함께 갱신되는 반응형 상태를 만듭니다. JavaScript에서는 `.value`로 접근하지만 템플릿에서는 자동으로 값이 풀립니다.
- `v-for`는 배열을 순회해 같은 구조의 UI를 반복 생성합니다. `:key`에는 항목을 구분할 수 있는 고유한 값을 사용해야 Vue가 변경된 요소를 정확히 추적할 수 있습니다.
- `v-if`와 `v-else`는 조건에 따라 DOM 요소를 생성하거나 제거합니다.
- `:value`는 JavaScript 값을 HTML 속성에 연결하고, `@input`은 사용자의 입력 이벤트를 처리합니다.
- 이벤트 버블링은 자식 요소에서 발생한 이벤트가 부모 요소로 전달되는 현상입니다. `.stop`은 내부적으로 `event.stopPropagation()`과 같은 역할을 합니다.

#### 느낀점

정적인 HTML 카드에 배열과 조건문을 연결하는 것만으로 데이터 변화에 대응하는 화면을 만들 수 있다는 점이 인상적이었습니다. 특히 상세보기 버튼을 누를 때 카드 선택까지 동시에 발생하는 문제를 `.stop`으로 해결하면서, 화면 기능을 구현할 때 이벤트가 어느 요소까지 전달되는지 이해하는 것이 중요하다는 것을 배웠습니다.

### 과제 2 - Weather Composition

#### 과제 목표

과제 1의 화면에 Composition API를 적용해 검색 결과처럼 원본 데이터에서 계산되는 값과, 상태 변화에 따라 실행되는 부수 효과를 구분해 구현하는 과제입니다.

#### 구현사항

- `searchQuery`, `selectedCityInfo`, `weatherList`, `searchInteractionCount`를 반응형 상태로 관리했습니다.
- `filteredWeatherList` computed를 사용해 도시 이름에 검색어가 포함된 데이터만 표시했습니다.
- 검색어가 비어 있으면 전체 도시를 표시하고, 일치하는 도시가 없으면 별도의 안내 문구를 출력했습니다.
- 검색 결과 수를 계산하는 `searchSummary` computed를 추가했습니다.
- `watch`로 선택 도시 문구 변경과 검색어 변경 횟수를 감시했습니다.
- `watchEffect`로 검색어의 현재 상태를 자동 추적해 콘솔에서 확인할 수 있게 했습니다.

#### 실행 화면에서 할 수 있는 것

- 검색어와 일치하는 도시만 실시간으로 필터링하기
- 검색 결과 개수와 검색어 변경 횟수 확인하기
- 검색 결과가 없을 때 빈 결과 안내 확인하기
- 카드 선택 결과를 상태바에서 확인하기
- 개발자 도구 콘솔에서 `watch`와 `watchEffect`의 실행 결과 확인하기

#### 사용한 Vue 기능

| 기능 | 코드 예시 | 하는 일 |
|---|---|---|
| `ref` | `ref(0)` | 검색어, 선택 정보, 변경 횟수를 저장합니다. |
| `computed` | `computed(() => ...)` | 원본 배열과 검색어로부터 필터 결과를 계산합니다. |
| `watch` | `watch(searchQuery, ...)` | 지정한 상태가 바뀔 때 부수 효과를 실행합니다. |
| `watchEffect` | `watchEffect(() => ...)` | 함수에서 사용한 반응형 값을 자동으로 추적합니다. |
| `Array.filter` | `weatherList.value.filter(...)` | 검색어가 포함된 도시만 새 배열로 반환합니다. |
| `v-if` | `filteredWeatherList.length === 0` | 검색 결과가 없을 때 안내를 표시합니다. |

#### 핵심 코드

검색 결과는 별도의 상태로 복사하지 않고, 원본 도시 목록과 검색어로부터 계산합니다.

```js
const filteredWeatherList = computed(() => {
  const query = searchQuery.value.trim()

  if (!query) return weatherList.value
  return weatherList.value.filter((item) => item.name.includes(query))
})
```

`watch`는 검색 변경 횟수를 누적하고, `watchEffect`는 현재 검색어를 자동으로 추적합니다.

```js
watch(searchQuery, () => {
  searchInteractionCount.value += 1
})

watchEffect(() => {
  console.log(`현재 검색어 '${searchQuery.value}'를 추적합니다.`)
})
```

#### 추가 구현한 내용

- 검색 결과를 필터링하는 기본 요구사항에 검색 결과 요약 문구를 추가했습니다.
- 검색창을 변경한 횟수를 반응형 상태로 기록했습니다.
- 일치하는 도시가 없을 때 빈 결과 안내가 나타나도록 했습니다.
- 과제 1에서 추가한 울산과 용인을 검색 대상에도 동일하게 반영했습니다.

#### 개념정리

- Composition API는 관련된 상태와 로직을 기능 단위로 가까이 배치할 수 있어 컴포넌트가 커져도 흐름을 파악하기 쉽습니다.
- `computed`는 의존하는 반응형 값이 변경될 때만 다시 계산되며, 계산된 결과를 캐시합니다. 원본 상태를 직접 바꾸기보다 파생 데이터를 만들 때 적합합니다.
- `watch`는 특정 상태의 이전 값과 새로운 값을 기준으로 부수 효과를 실행할 때 사용합니다.
- `watchEffect`는 함수 안에서 사용한 반응형 값을 자동으로 의존성에 등록합니다. 간결하지만 무엇을 감시하는지 명확해야 하므로 복잡한 로직에서는 `watch`가 더 적합할 수 있습니다.
- 검색 결과처럼 원본 배열로부터 만들어지는 값은 별도의 `ref`에 복사하기보다 `computed`로 표현해야 상태 불일치를 줄일 수 있습니다.

#### 느낀점

검색 결과를 직접 갱신하는 방식보다 `computed`로 선언하는 방식이 훨씬 단순하고 안전했습니다. 처음에는 `watch`와 `computed`의 역할이 비슷하게 느껴졌지만, 화면에 필요한 값은 `computed`, 로그나 횟수 증가 같은 부수 효과는 `watch`로 구분하니 코드의 목적이 명확해졌습니다. 감시자를 다른 computed 내부에 만들면 중복 등록될 수 있다는 점도 확인하면서 반응형 함수의 선언 위치가 중요하다는 것을 알게 되었습니다.

### 과제 3 - Weather Component

#### 과제 목표

한 파일에 모여 있던 날씨 화면을 역할별 컴포넌트로 분리하고, 부모와 자식이 props와 emits로 통신하며 slot으로 공통 레이아웃을 재사용하는 구조를 연습하는 과제입니다.

#### 구현사항

- `WeatherParent.vue`가 모든 날씨 데이터와 검색·선택 상태를 관리하도록 구성했습니다.
- `BaseDashboardCard.vue`에 `<slot>`을 배치해 검색 영역과 목록 영역이 같은 카드 디자인을 공유하도록 했습니다.
- `SearchBar.vue`는 검색어와 지원 도시 목록을 props로 받고, 입력 시 `update-query` 이벤트를 부모에게 전달합니다.
- `WeatherCard.vue`는 도시 객체를 props로 받고, 카드 선택과 상세보기를 각각 `select-card`, `click-detail` 이벤트로 전달합니다.
- 각 컴포넌트의 스타일은 `<style scoped>`에 분리했습니다.
- 추가 기능으로 Element Plus 카드·입력창·태그·버튼을 적용하고 습도 및 날씨별 테마를 표시했습니다.

#### 실행 화면에서 할 수 있는 것

- Element Plus 입력창에서 지원 도시 검색하기
- 검색 결과에 따라 재사용 가능한 날씨 카드 목록 확인하기
- 카드 클릭 결과를 부모 컴포넌트의 상태바에서 확인하기
- 자세히 보기 버튼으로 도시 상세 알림 확인하기
- 전역 단위 설정에 따라 섭씨와 화씨 표시 전환하기
- 날씨 상태별 카드 색상, 아이콘과 습도 확인하기

#### 사용한 Vue 기능

| 기능 | 적용 컴포넌트 | 하는 일 |
|---|---|---|
| Props | `SearchBar`, `WeatherCard` | 부모의 검색 상태와 도시 데이터를 자식에게 전달합니다. |
| Emits | `SearchBar`, `WeatherCard` | 입력, 카드 선택, 상세보기 행동을 부모에게 알립니다. |
| Slot | `BaseDashboardCard` | 같은 카드 틀 안에 서로 다른 콘텐츠를 삽입합니다. |
| `computed` | 부모 및 자식 컴포넌트 | 검색 목록, 온도 단위, 카드 테마를 계산합니다. |
| `<style scoped>` | 각 컴포넌트 | 스타일이 다른 컴포넌트에 의도치 않게 적용되는 것을 줄입니다. |
| Pinia Store | `WeatherCard` | 여러 화면에서 공유하는 온도 단위를 읽습니다. |

#### 컴포넌트 구성

```text
WeatherParent.vue
├── BaseDashboardCard.vue
│   └── SearchBar.vue
└── BaseDashboardCard.vue
    └── WeatherCard.vue × 검색 결과 수
```

#### 핵심 코드

부모는 검색 상태를 자식에게 전달하고, 자식이 emit한 새 값을 받아 상태를 변경합니다.

```vue
<SearchBar
  :current-query="searchQuery"
  :supported-cities="supportedCityNames"
  @update-query="searchQuery = $event"
/>
```

날씨 카드는 도시 객체를 props로 받고 사용자 행동을 의미 있는 이벤트로 부모에게 전달합니다.

```js
const props = defineProps({
  cityItem: { type: Object, required: true },
})

defineEmits(['select-card', 'click-detail'])
```

```vue
<el-button @click.stop="$emit('click-detail', cityItem.id)">
  자세히 보기
</el-button>
```

#### 추가 구현한 내용

- 검색바, 날씨 카드와 공통 카드 틀을 실제 부모 화면에서 조합했습니다.
- Element Plus 컴포넌트와 아이콘을 적용해 UI를 개선했습니다.
- 날씨 상태에 따라 맑음·구름·비·눈 테마와 아이콘이 달라지도록 했습니다.
- 습도 정보와 섭씨·화씨 전환을 날씨 카드에 추가했습니다.
- 모바일에서는 날씨 카드가 한 열로 배치되는 반응형 레이아웃을 적용했습니다.

#### 개념정리

- props는 부모가 자식에게 데이터를 전달하는 단방향 통로입니다. 자식은 받은 props를 직접 변경하지 않고 필요한 변경을 부모에게 요청해야 합니다.
- emits는 자식에서 발생한 사용자 행동을 부모에게 알리는 통로입니다. 이 프로젝트에서는 입력 변경, 카드 선택, 상세보기 행동을 각각 의미 있는 이벤트 이름으로 분리했습니다.
- slot은 공통 레이아웃 안에 부모가 원하는 콘텐츠를 삽입할 수 있게 해 재사용성을 높입니다.
- 상태를 부모에 두고 자식이 props와 emits로 통신하는 구조를 사용하면 여러 자식이 같은 데이터를 일관되게 사용할 수 있습니다.
- `<style scoped>`는 생성된 고유 속성을 이용해 스타일의 적용 범위를 해당 컴포넌트로 제한합니다.

#### 느낀점

처음에는 하나의 파일에 작성하는 편이 빠르게 느껴졌지만 검색, 카드, 레이아웃을 분리하자 각 파일의 역할이 훨씬 명확해졌습니다. 단순히 파일을 나누는 것만으로는 컴포넌트화가 완성되는 것이 아니며, 실제 부모 템플릿에서 props와 emits를 통해 조합해야 한다는 점을 배웠습니다. 이벤트 이름을 기능 중심으로 정하면 부모 코드만 읽어도 자식에서 어떤 행동이 발생하는지 이해하기 쉬웠습니다.

### 종합 과제 - Weather Hands-on

#### 과제 목표

앞선 세 과제에서 연습한 Vue 문법과 컴포넌트 구조를 바탕으로 Router, Pinia, Axios, 외부 UI 라이브러리와 실제 날씨 API를 결합해 서비스 형태의 애플리케이션으로 확장하는 과제입니다. 추가 프로젝트로 기상 조건을 분석해 코스별 러닝 시간을 추천하는 기능도 구현했습니다.

#### 구현사항

- Vue Router를 적용해 대시보드, 도시 상세, 서비스 소개, 러닝 추천, 404 화면을 분리했습니다.
- 모든 페이지 컴포넌트는 동적 import로 지연 로딩하며, `/weather/:cityId` 동적 경로와 Catch-all Route를 적용했습니다.
- Pinia의 config Store에서 섭씨·화씨 단위와 라이트·다크 테마를 관리합니다. 테마는 `localStorage`에 저장됩니다.
- Axios 인스턴스를 서비스별로 분리하고 타임아웃과 오류 메시지를 정의했습니다.
- OpenWeatherMap으로 5개 도시의 현재 날씨와 5일/3시간 예보를 조회합니다.
- Open-Meteo로 대기질, 미세먼지, 초미세먼지, 자외선 및 러닝 코스의 시간별 예보를 조회합니다.
- Element Plus로 내비게이션, 카드, 입력창, 태그, 스켈레톤, 오류·빈 결과 화면을 구성했습니다.
- 러닝 추천에서는 현재 시각부터 자정까지 기온, 체감온도, 습도, 구름양, 자외선을 분석해 안전점수와 시간별 순위를 계산합니다.
- Open-Meteo 연결이 지연되면 OpenWeatherMap 예보로 자동 전환하고, 추정 데이터임을 화면에 안내합니다.
- OpenAI API 없이 규칙 기반 리포트를 사용해 별도 AI 비용 없이 동작하도록 구성했습니다.
- ESLint, 자동 테스트, Vite 빌드와 Vercel SPA rewrite 설정을 추가했습니다.

#### 실행 화면에서 할 수 있는 것

- 서울, 수원, 부산, 울산, 용인의 실시간 날씨 비교하기
- 도시 상세 화면에서 현재 날씨, 시간별 예보, 대기질과 자외선 확인하기
- 섭씨·화씨 단위와 라이트·다크 테마 전환하기
- 여섯 개 대표 러닝 코스 중 원하는 코스와 페이스 선택하기
- 현재 한국 시간부터 23시까지 러닝 안전점수와 시간별 순위 확인하기
- 최적 출발 시간, 주의사항과 준비 팁이 포함된 규칙 기반 리포트 확인하기
- API 오류가 발생했을 때 안내 메시지와 다시 시도 기능 사용하기

#### 사용한 기술과 역할

| 기술 | 적용 내용 | 하는 일 |
|---|---|---|
| Vue Router | 정적·동적·Catch-all 경로 | URL에 맞는 페이지를 표시하고 직접 접근을 처리합니다. |
| Pinia | 단위·테마 Store | 여러 화면이 공유하는 설정을 중앙에서 관리합니다. |
| Axios | API별 Client | 날씨와 대기질 데이터를 비동기로 요청합니다. |
| OpenWeatherMap | 현재 날씨·예보 | 도시 및 위도·경도 기준 날씨를 제공합니다. |
| Open-Meteo | 시간별 예보·대기질·UVI | 러닝 분석과 상세 환경 정보를 제공합니다. |
| Element Plus | 카드·입력·버튼·상태 UI | 화면 디자인과 사용자 피드백을 일관되게 구성합니다. |
| 규칙 기반 계산 | 안전점수·시간 순위 | API 비용 없이 설명 가능한 추천 결과를 만듭니다. |
| ESLint·Test | 정적 검사·로직 테스트 | 코드 오류와 계산 규칙의 회귀를 확인합니다. |

#### 핵심 코드

모든 페이지는 동적 import로 불러오며, 도시 ID를 받는 상세 경로와 정의되지 않은 주소를 처리하는 404 경로를 포함합니다.

```js
const routes = [
  { path: '/', component: () => import('../views/WeatherHomeView.vue') },
  { path: '/running', component: () => import('../views/RunningRecommendationView.vue') },
  { path: '/weather/:cityId', component: () => import('../views/WeatherDetailView.vue') },
  { path: '/:pathMatch(.*)*', component: () => import('../views/NotFoundView.vue') },
]
```

OpenWeatherMap 키는 Vite 환경변수에서 읽고, 공통 설정을 가진 Axios 인스턴스로 요청합니다.

```js
const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY

const weatherClient = axios.create({
  baseURL: 'https://api.openweathermap.org/data/2.5',
  timeout: 10000,
})
```

러닝 시간은 각 시간대의 열부하와 자외선 위험을 점수화한 뒤 안전점수가 높은 순서로 정렬합니다. 구름이 많아도 자외선 위험 자체는 낮추지 않습니다.

```js
const heatRisk = getHeatRisk(weather)
const uvRisk = getUvRisk(weather.uvIndex)
const blocked = weather.uvIndex >= 8 || weather.apparentTemperature >= 35
const safetyScore = Math.round(100 - heatRisk * 0.65 - uvRisk * 0.35)
```

#### 추가 구현한 내용

- 과제의 기본 세 도시에 울산과 용인을 추가하고 전체 API·상세 화면에 연결했습니다.
- 서울 여의도한강공원, 수원 광교호수공원, 부산 해운대해수욕장, 울산 일산해수욕장과 여천천 산책로, 용인 단국대학교 대운동장을 러닝 코스로 구성했습니다.
- 초기 5시간 분석을 현재 한국 시간부터 자정까지의 동적 분석으로 확장했습니다.
- 기온뿐 아니라 체감온도, 습도, 구름양과 UVI를 함께 평가합니다.
- 고온·고습은 열부하를 높이고, 많은 구름은 낮 시간의 복사열만 소폭 낮추며, UVI는 구름양과 별도로 평가하도록 규칙을 정의했습니다.
- Open-Meteo 요청이 지연되면 OpenWeatherMap 예보를 이용하는 대체 경로와 10분 캐시를 추가했습니다.
- OpenAI API를 제거하고 테스트 가능한 규칙 기반 문장 생성으로 변경해 비용과 키 관리 부담을 없앴습니다.
- 로딩, 빈 결과, API별 오류 안내와 재시도를 포함해 실패 상황에서도 화면 흐름을 유지하도록 했습니다.

#### 개념정리

- Vue Router의 `RouterLink`와 `RouterView`는 URL과 화면 컴포넌트를 연결합니다. Programmatic Navigation은 사용자 행동이나 로직의 결과에 따라 `router.push()`로 이동할 때 사용합니다.
- 동적 경로의 파라미터는 `route.params`로 읽을 수 있고, Catch-all Route는 정의되지 않은 주소를 404 화면으로 처리합니다.
- Pinia Store는 여러 페이지와 컴포넌트가 공유하는 상태를 중앙에서 관리합니다. state는 원본 상태, getter는 파생 값, action은 상태 변경 로직을 담당합니다.
- Axios 인스턴스를 API별로 분리하면 base URL과 timeout 같은 공통 설정을 한곳에서 관리할 수 있습니다.
- `Promise.all`은 모든 요청이 성공해야 하는 데이터에 적합하고, `Promise.allSettled`는 일부 요청이 실패해도 성공한 결과를 보여 줘야 할 때 유용합니다.
- 환경변수 이름에 `VITE_`가 붙으면 브라우저 번들에서 접근할 수 있으므로 비밀 서버 키를 저장하는 용도로는 적합하지 않습니다. 공개 배포 시에는 API 제공자의 사용량 정책을 확인하고 사용량을 주기적으로 점검해야 합니다.
- 외부 UI 라이브러리는 개발 속도와 일관성을 높이지만, 컴포넌트 의미와 상태 흐름은 애플리케이션에서 직접 설계해야 합니다.
- 러닝 안전점수처럼 설명 가능한 규칙 기반 계산은 결과 재현과 테스트가 쉽고, 비용이나 네트워크 상태에 영향을 받지 않는 장점이 있습니다.

#### 구현 중 어려웠던 점과 해결

- OpenWeatherMap 키를 일반 `env` 이름으로 읽어 `undefined`가 전달되던 문제는 Vite 규칙에 맞춰 `VITE_OPENWEATHER_API_KEY`로 변경했습니다.
- Open-Meteo 연결이 지연되면 전체 분석이 실패하던 문제는 OpenWeatherMap 대체 예보와 캐시를 추가해 해결했습니다.
- 기존 6개 시간대만 분석하던 로직은 한국 현재 시각을 기준으로 자정까지 필요한 시간 수를 동적으로 계산하도록 변경했습니다.
- API 응답 구조가 서로 달라 현재 날씨, 3시간 예보, 대기질 데이터를 화면 전용 객체로 변환하는 서비스 계층을 두었습니다.
- API가 실패해도 화면 전체가 깨지지 않도록 로딩, 재시도, 부분 실패 경고와 규칙 기반 대체 결과를 구성했습니다.

#### 느낀점

단순한 날씨 카드에서 시작해 라우팅, 전역 상태, 외부 API, UI 라이브러리와 도메인 로직까지 단계적으로 확장하면서 Vue 애플리케이션의 전체 구조를 경험할 수 있었습니다. 기능이 많아질수록 화면 컴포넌트가 API 형식과 계산 규칙을 모두 직접 처리하지 않도록 서비스, Store, 유틸리티로 역할을 나누는 것이 중요했습니다. 또한 외부 API는 항상 성공한다고 가정할 수 없으므로 오류 메시지와 대체 경로도 핵심 기능의 일부라는 점을 배웠습니다. 마지막으로 LLM 없이도 명확한 물리 규칙과 테스트 가능한 점수 계산만으로 실용적인 추천을 만들 수 있었고, 비용·재현성·설명 가능성까지 함께 고려하는 설계가 필요하다고 느꼈습니다.

### 전체 회고와 향후 개선점

이번 과제를 통해 Vue 문법을 개별적으로 사용하는 단계에서 벗어나 데이터 흐름, 컴포넌트 책임, API 실패 대응까지 함께 설계하는 경험을 했습니다. 특히 작은 Mockup을 유지한 채 Composition API와 컴포넌트 구조로 발전시키는 과정에서 리팩터링의 의미를 이해할 수 있었습니다.

향후에는 다음 내용을 추가로 개선할 수 있습니다.

- 실제 경로 좌표 배열을 이용한 지도 및 정확한 코스 거리 계산
- 가로수·건물·시간대별 태양 고도를 반영한 그늘 비율 계산
- 강수량, 풍속, 미세먼지를 포함한 러닝 안전점수 고도화
- API 응답을 Mocking한 서비스 계층 테스트와 Vue 컴포넌트 테스트 추가
- Element Plus 전체 import를 자동 import 방식으로 변경해 초기 번들 크기 축소
- Vercel 배포 후 Lighthouse와 모바일 환경을 이용한 성능·접근성 검증

## 프로젝트 구조

```text
src/
├── components/
│   ├── exercise/       # 날씨 과제 및 대시보드 컴포넌트
│   └── running/        # 러닝 추천 UI 컴포넌트
├── data/               # 러닝 코스 데이터
├── router/             # Vue Router 설정
├── services/           # OpenWeatherMap / Open-Meteo API 모듈
├── stores/             # Pinia 전역 설정
├── utils/              # 러닝 위험도·시간 범위 계산
└── views/              # 라우트 단위 화면
```

## 배포

프로덕션 정적 파일은 다음 명령으로 `dist/`에 생성됩니다.

```bash
npm run check
```

Vercel에서 저장소를 가져오고 `VITE_OPENWEATHER_API_KEY` 환경변수를 등록하면 됩니다. `vercel.json`에는 Vue Router 직접 접근을 위한 SPA rewrite가 포함되어 있습니다. 다른 정적 호스팅을 사용할 때도 모든 경로를 `index.html`로 연결해야 합니다.

## 참고 사항

- OpenWeatherMap 무료 키는 발급 직후 활성화까지 시간이 걸릴 수 있습니다.
- Open-Meteo가 지연되면 러닝 예보는 OpenWeatherMap 데이터로 자동 전환됩니다.
- 코스 거리와 그늘 비율은 프로젝트 시연용 추정값입니다.
- 러닝 추천은 운동 계획을 위한 참고 정보이며 의료 진단이나 안전 보장을 의미하지 않습니다.
