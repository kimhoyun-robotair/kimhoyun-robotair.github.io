---
title: Wahba 문제와 별을 이용한 자세 추정
description: 관측한 별의 방향으로 우주선의 자세를 구하는 원리와 자세 추정 과정에서 QUEST가 담당하는 역할을 정리한다.
topic: space-robotics
lang: ko
tags: [Star tracker, Attitude estimation, Fundamentals]
updated: 2026-11-16
status: growing
---

이 글은 [[star-tracker-sensor-model|스타 트래커 센서 모델 정리 노트]]의 수학적 배경을 모아 둔 것이다. 핵심 질문은 **알려진 별의 방향과 센서가 관측한 별의 방향을 가장 잘 일치시키는 회전은 무엇인가?** 이다.

## 가중 방향 정합 문제

Wahba 문제는 서로 대응하는 벡터 관측값을 이용해 회전을 추정한다.

$$
\min_{A\in SO(3)}\frac{1}{2}\sum_{k=1}^{N}
a_k\left\|\mathbf{w}_k-A\mathbf{v}_k\right\|^2.
$$

| 기호 | 의미 |
| --- | --- |
| $\mathbf{v}_k$ | 카탈로그·기준 좌표계에서 표현한 $k$번째 별의 기준 방향 |
| $\mathbf{w}_k$ | 센서 좌표계에서 표현한 같은 별의 관측 방향 |
| $A$ | 기준 좌표계의 벡터를 센서 좌표계로 변환하는 회전 행렬 |
| $a_k$ | 관측의 신뢰도를 반영하는 음이 아닌 가중치 |
| $N$ | 서로 대응하는 관측 쌍의 수 |
| $SO(3)$ | 3차원 회전 행렬들의 집합 |

목적함수는 각각의 측정 방향과 회전시킨 기준 방향을 비교한다. 잔차가 작을수록 두 벡터 집합이 추정한 자세에서 더 잘 일치한다.

이 문제는 Grace Wahba가 1965년 발표한 [*A Least Squares Estimate of Satellite Attitude*](https://pages.stat.wisc.edu/~wahba/ftp1/oldie/wahbasproblem.pdf)에서 처음 정식화했다.

## QUEST의 역할

**QUEST**는 Wahba의 자세 결정 문제를 효율적으로 푸는 쿼터니언 기반 방법이다. 서로 대응하는 방향 벡터와 가중치를 입력으로 사용한다. 원본 노트에서 참조한 문헌은 1981년 논문 [*Three-Axis Attitude Determination from Vector Observations*](https://arc.aiaa.org/doi/10.2514/3.19717)이다.

[[star-tracker-sensor-model|DLR 센서 모델]]에서는 별 카탈로그의 방향이 기준 벡터가 된다. 시뮬레이션의 좌표 변환과 잡음 주입을 통해 관측 벡터를 만들고, QUEST가 이 대응 관계로부터 자세를 추정한다.

이 해법 자체가 별을 검출하거나 영상의 중심점을 계산하거나 영상 속 별을 카탈로그의 별과 대응시키는 것은 아니다. 이 작업들은 영상 기반 스타 트래킹 시스템의 별도 구성 요소다.

## 좌표계와 표기 규약

회전이 어느 좌표계에서 어느 좌표계로 향하는지 항상 명시해야 한다. 이 글에서는

$$
\mathbf{v}^{b}=C_{bi}\mathbf{v}^{i}
$$

가 관성좌표계의 벡터를 동체 좌표계로 변환한다. 반대 방향으로 변환하려면 역회전을 사용해야 한다. 추정기를 시뮬레이션이나 제어 소프트웨어와 연결할 때는 쿼터니언 성분의 순서와 회전 규약도 지정해야 한다.

## 참고 문헌

1. Grace Wahba, [*A Least Squares Estimate of Satellite Attitude*](https://pages.stat.wisc.edu/~wahba/ftp1/oldie/wahbasproblem.pdf), 1965.
2. M. D. Shuster와 S. D. Oh, [*Three-Axis Attitude Determination from Vector Observations*](https://arc.aiaa.org/doi/10.2514/3.19717), 1981.
3. [NASA Goddard의 자세 결정 알고리즘 비교 연구](https://ntrs.nasa.gov/citations/19990104598), 1999.
