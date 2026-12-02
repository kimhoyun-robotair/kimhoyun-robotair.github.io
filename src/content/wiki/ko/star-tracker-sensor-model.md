---
title: 실시간 스타 트래커 센서 모델
description: 궤도상 서비스의 지상 검증을 위한 자세 추정, 현실적인 센서 잡음, 측정 중단 모델을 정리한 논문 노트.
topic: space-robotics
lang: ko
tags: [Star tracker, Sensor modeling, Attitude estimation, Paper notes]
updated: 2026-11-16
status: growing
---

> **발표 정리 노트.** iSpaRo 2026에서 Tobias Kamp(DLR)가 발표한 *A Real-Time-Capable Star Tracker Sensor Model for Ground-Based Verification of On-Orbit Servicing Applications*를 정리한 글이다. 그림은 DLR 발표 자료에서 가져왔으며, 각 캡션에 출처를 표시했다.

## 연구 배경

DLR의 **OOS-Sim**은 궤도상 서비스(on-orbit servicing)를 시험하기 위한 지상 시설이다. 실제 운용 상황을 더 잘 재현하려면 정상적인 측정뿐 아니라 측정에 실패하는 조건까지 표현할 수 있는 센서 모델이 필요하다.

스타 트래커는 알려진 별의 방향을 이용해 우주선의 자세를 추정한다. 관성 센서와 다른 광학 센서를 보완하지만, 자체적으로도 광학 센서이므로 밝은 천체, 제한된 가시성, 측정 잡음의 영향을 받는다.

<figure><img src="/images/wiki/star-tracker/image.png" alt="궤도상 서비스 검증 과정에서 센서 모델의 역할을 보여주는 DLR 발표 슬라이드" loading="lazy" /><figcaption>검증 과정에 포함되는 센서 모델. 출처: DLR, Tobias Kamp, iSpaRo 2026 발표 자료.</figcaption></figure>

시험 시설의 배경은 [OOS-Sim 논문(ICRA 2015)](https://ieeexplore.ieee.org/abstract/document/7139588)에 설명되어 있다. 별을 이용한 자세 추정의 수학적 기반은 [[wahbas-problem|Wahba 문제와 QUEST]]다.

## 모델이 다루는 범위

이 모델은 실시간 시험 환경에서 실행할 수 있는 속도를 유지하면서, 현실적인 **자세 측정값**과 **측정 가능 여부**를 재현하는 것을 목표로 한다.

| 요구사항 | 모델링하는 현상 |
| --- | --- |
| 측정 잡음 | 상관관계가 있는 가우시안 잡음과 광축 주위의 더 큰 불확실성 |
| 측정 중단 | 태양, 지구, 달이 관련 시야 또는 회피 영역에 들어오는 상황 |
| 별 카탈로그 | 실제 별 카탈로그를 이용한 별의 방향 |
| 조정 가능성 | 샘플링 주기, 잡음 크기, 추적할 별의 수, 보정 파라미터 설정 |
| 계산 성능 | 실시간 시뮬레이션과 함께 실행할 수 있는 계산 속도 |

이 추상화에는 영상 생성, 검출기 잡음, 광학 왜곡, 중심점 추출, 영상 기반 별 식별·추적이 포함되지 않는다. 고차 기준좌표계 효과, 장동, 광행차, 별의 고유운동도 생략한다.

따라서 **시야 안에 있는 카탈로그의 별을 선택하는 작업과 영상에서 별을 검출하고 식별하는 작업은 구분해야 한다.**

## 모델의 구성

<figure><img src="/images/wiki/star-tracker/image-1.png" alt="카탈로그 선택, 좌표 변환, 잡음 주입, QUEST와 별도의 시야 내 천체 계산으로 구성된 DLR 모델" loading="lazy" /><figcaption>자세 결정과 천체 가시성 판단의 두 처리 경로. 출처: DLR 발표 자료.</figcaption></figure>

모델은 우주선의 실제 자세와 관성좌표계에서의 위치를 입력받는다. 이를 이용해 서로 관련된 두 가지 계산을 수행한다.

1. **자세 결정:** 관측 가능한 별을 선택하고, 방향 벡터를 좌표 변환한 뒤 잡음을 더해 자세를 계산한다.
2. **시야 내 천체 계산:** 우주선의 기하 정보와 천체력 모델로 밝은 천체가 관련 센서 영역에 들어오는지 판단한다.

### 자세 결정

별 카탈로그의 적경과 적위를 이용하면 관성좌표계에서의 별 방향 벡터를 구할 수 있다. 우주선의 실제 자세와 센서의 시야에 따라 관측할 수 있는 별이 결정된다.

선택된 별의 관성좌표계 방향 벡터를 센서·동체 좌표계로 변환하고 측정 잡음을 더한다. 이렇게 얻은 벡터와 대응하는 카탈로그 벡터를 [[wahbas-problem|Wahba의 가중 자세 정합 문제]]를 푸는 추정기인 QUEST에 입력한다.

관성좌표계 벡터를 동체 좌표계로 변환하는 행렬을 $C_{bi}$라고 하면 목적함수는 다음과 같다.

$$
\min_{C_{bi}\in SO(3)} \frac{1}{2}
\sum_{k=1}^{N} a_k
\left\|\tilde{\mathbf{v}}_k^b-C_{bi}\mathbf{v}_k^i\right\|^2.
$$

모델은 추정 자세 쿼터니언과 자세 오차의 추정 공분산을 출력한다. 위첨자 $i$와 $b$는 각각 관성좌표계와 동체 좌표계를 나타내며, $a_k$는 각 관측의 신뢰도를 반영하는 가중치다.

### 측정 가능 여부

천체력 모델은 시간에 따른 천체의 위치를 제공한다. 이를 우주선의 위치와 자세에 결합하면 **달, 태양, 지구**에 대한 가시성을 판단할 수 있다.

<figure><img src="/images/wiki/star-tracker/image-2.png" alt="스타 트래커의 시야와 회피각의 기하학적 관계" loading="lazy" /><figcaption>시야와 회피각은 서로 다른 역할을 한다. 출처: DLR 발표 자료.</figcaption></figure>

시야는 별을 관측하는 영역을 정의한다. 회피각은 밝은 천체와 센서의 관측 방향 사이에 확보해야 하는 각도 간격을 나타낸다. 이 조건들을 이용하면 검출기 영상 전체를 렌더링하지 않고도 별 측정이 불가능해지는 상황을 표시할 수 있다.

## 발표에서 보고한 결과

발표에서는 **북극성과 작은곰자리**를 이용해 카탈로그의 기하 관계를 보여준다. 이어서 스타 트래커를 천천히 회전시켜, 이산적으로 출력되는 자세 측정값과 광축 주위에서 더 크게 나타나는 자세 불확실성을 확인한다.

<figure><img src="/images/wiki/star-tracker/image-3.png" alt="시뮬레이션에서의 북극성과 작은곰자리 방향" loading="lazy" /><figcaption>카탈로그 기반 별의 기하 관계. 출처: DLR 발표 자료.</figcaption></figure>

<figure><img src="/images/wiki/star-tracker/image-4.png" alt="천천히 회전하는 스타 트래커의 자세 추정 결과" loading="lazy" /><figcaption>느린 회전 중의 자세 추정. 출처: DLR 발표 자료.</figcaption></figure>

<figure><img src="/images/wiki/star-tracker/image-5.png" alt="스타 트래커의 잡음 특성을 보여주는 자세 오차와 추정 공분산" loading="lazy" /><figcaption>자세 오차와 추정 공분산. 출처: DLR 발표 자료.</figcaption></figure>

가시성 예제는 보름달이 있는 상황에서 스타 트래커를 회전시키며 천체 관련 상태 표시가 언제 바뀌는지 보여준다.

<figure><img src="/images/wiki/star-tracker/image-6.png" alt="스타 트래커가 회전할 때 천체가 시야에 들어오는지 계산한 결과" loading="lazy" /><figcaption>회전 중 천체 가시성의 변화. 출처: DLR 발표 자료.</figcaption></figure>

구현에는 **Modelica**를 사용하며, **FMI(Functional Mock-up Interface)**를 통해 MATLAB/Simulink 같은 도구에서 사용할 수 있도록 내보낸다. 발표를 정리한 원본 노트에는 **Modelica에서 실시간 대비 약 30배**, **Simulink의 FMU에서 약 24배**의 실행 속도가 기록되어 있다. 이는 발표자들의 환경에서 보고된 결과이므로, 벤치마크로 사용하려면 하드웨어와 시간 측정 방법을 확인해야 한다.

## 정리와 시사점

- 실험 목적에 맞는 추상화 수준을 선택해야 한다. GNC 검증에서는 전체 별 영상 처리 파이프라인보다 현실적인 자세 오차와 측정 중단 모델이 더 적합할 수 있다.
- 잡음을 모든 회전축에 동일하게 적용하기보다 방향에 따른 불확실성을 유지해야 한다.
- 정확도와 함께 측정 가능 여부를 모델링해야 한다. 정상적인 측정이 정확하더라도 측정 누락은 추정기의 동작을 바꿀 수 있다.
- 알려진 별의 대응 관계처럼 시뮬레이션이 제공하는 가정과, 실제 영상 처리 파이프라인이 스스로 확보해야 하는 기능을 구분해야 한다.

## 출처와 관련 노트

- Tobias Kamp와 Marco De Stefano, *A Real-Time-Capable Star Tracker Sensor Model for Ground-Based Verification of On-Orbit Servicing Applications*, DLR, iSpaRo 2026 발표. 이름과 발표 정보는 원본 공부 노트와 슬라이드의 출처 표기를 따른다.
- [iSpaRo 2026 최종 프로그램](https://www.isairas-isparo.de/archiv/web/userfiles/isairas-isparo2026/261104_1136_i-SAIRAS_iSpaRo_2026_Final_Programme.html).
- [OOS-Sim: 궤도상 서비스의 지상 검증](https://ieeexplore.ieee.org/abstract/document/7139588).
- [[wahbas-problem|Wahba 문제와 QUEST]] — 자세 추정의 수학적 기반.

*원본 노트는 2026년 11월 16일에 작성했다. 당시 공개 프리프린트나 구현 링크는 기록하지 않았으며, 확인한 뒤 추가할 수 있다.*
