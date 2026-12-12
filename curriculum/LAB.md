# Atlas — LAB: the lab toolbox to simulate and measure on the lab machine

> **Goal**: give you, a young developer, a **concrete** lab toolbox to reproduce the pressures of a real backend on a single lab machine: load, latency, failures, queues, databases, object storage, local Kubernetes, emulated AWS services, observability and chaos. The goal is not to install as many tools as possible. The goal is to **measure**, find the bottleneck, add **the smallest building block** that fixes it, then measure again.
>
> **Version and link verification date**: 1 December 2026. Each version below was read on the official release or download page. The links are in the verification log at the end of the document (§8). When a page failed, it is marked **unverified**.
>
> **Rule of rigor**: no title, author, edition, link or figure is invented. The RAM and CPU figures are **engineering assumptions**, not measurements: they serve to set safety ceilings, and the first action of a session is to replace them with a real measurement (`docker stats`, `cgroup`). The publication dates and versions are accurate as of 1 December 2026.
>
> **Lab machine**: 8 cores, 23 GB of RAM, about 120 GB of free disk, **shared with production sites**. This document only writes: nothing is installed, no container is started, no load is generated. The commands are templates to run later, during an authorized window, after the security gate in §6.
>
> **Scope**: simulation and measurement. The architecture patterns are in `CATALOG.md`, the real-world cases in `REAL-WORLD-CASES.md`, the sources in `SOURCES.md`. This document does not repeat the patterns: it says **what to use to trigger and measure them**.

---

## Table of contents

- 0. The safety contract, above all
- 1. The method: measure first
- 2. Map of the lab toolbox
- 3. The tool sheets
- 4. Profiles, budget and ceilings
- 5. The reference compose
- 6. Safety and shutdown scripts
- 7. Measurement recipes by project
- 8. Verification log
- 9. What could not be verified
- 10. How to re-verify a version
- 11. A final word

---

## 0. The safety contract, above all

The lab machine is not an empty machine. It hosts production sites. A container without limits, a load test launched at 2 p.m., a poorly filtered `docker system prune`, or a broker that fills the disk can bring those sites down. Lab safety comes before measurement quality.

### 0.1 The seven non-negotiable rules

1. **Nothing runs permanently.** The lab starts for a session, measures, then stops. No "just in case" containers.
2. **Every container has a ceiling.** `--cpus`, `--memory`, `--memory-swap`, `pids_limit`, log rotation. A container without limits is forbidden, even a small one.
3. **The lab has its own network and its own Compose project.** Project name `labo`, network `labo`, volumes `labo_*`. It never joins the network of the production sites.
4. **Interface ports listen on `127.0.0.1`, never on `0.0.0.0`.** Dashboards are not exposed to the Internet.
5. **No load target outside the allowlist.** k6 rejects any URL whose host is not explicitly authorized. We never test a production domain, even "just to see".
6. **Heavy loads only at night, with automatic shutdown.** Window 01:00–05:00 by default, `timeout`, watchdog, and manual stop possible at any time.
7. **No global `docker system prune`.** Cleanup is done only with `docker compose -p labo down -v` and label filters. Never a deletion that could touch production.

### 0.2 The security gate

No session starts without passing the three checks: time window, resource margin, and session lock.

```mermaid
flowchart TD
    A["Lab session request"] --> B{"Window 01:00-05:00?"}
    B -- no --> X["Refused: return to the window"]
    B -- yes --> C{"Enough free RAM?"}
    C -- no --> X
    C -- yes --> D{"Low CPU load?"}
    D -- no --> X
    D -- yes --> E{"Enough free disk?"}
    E -- no --> X
    E -- yes --> F["Set the lab lock"]
    F --> G["Start a single profile: A, B or C"]
    G --> H["Watchdog + timeout"]
    H --> I["Measure and record"]
    I --> J["Stop: compose -p labo down -v"]
    J --> K["Remove the lock"]
```

The default thresholds, to adjust after a week of observation:

| Check | Default threshold | Why |
|---|---|---|
| Free RAM (`MemAvailable`) | at least 10 GB | leave at least 13 GB for production |
| 1-minute load (`load1`) | at most 2 on 8 cores | do not add CPU contention |
| Free disk | at least 60 GB | keep a margin after the lab's 25 GB |
| Window | 01:00–05:00 | off-peak periods of the hosted sites |
| Maximum duration | 2 h by default | avoid forgotten sessions |

> **Mind the time zones.** If the production sites serve users in another time zone, the local "night" may not be off-peak. Check the real peak hours before choosing the window.

### 0.3 What the lab is not allowed to do

- Test a URL, an IP or a domain that is not in `LABO_ALLOWED_HOSTS`.
- Use production credentials, volumes, secrets or databases.
- Publish a port on `0.0.0.0`, mount `/var/run/docker.sock` in an application container, or use `--net=host`.
- Run `k3d` and `kind` at the same time, or stack profiles A, B and C.
- Use `--privileged` outside the chaos daemon, and only inside the k3d cluster.
- Keep test data beyond the session.
- Launch a load while production is already under strain.

### 0.4 The resource budget of the lab machine

| Item | Total | Reserved for production | Lab ceiling |
|---|---:|---:|---:|
| CPU | 8 cores | at least 4 | at most 4 |
| RAM | 23 GB | at least 13 GB | at most 9 GB |
| Disk | about 120 GB free | at least 80 GB | at most 25 GB |
| Duration | — | — | 2 h per session |

These ceilings are **sums of Docker limits**, not reservations. A container limited to 2 GB may use only 300 MB. That is precisely the point: the ceiling protects production, and measurement tells the truth.

---

## 1. The method: measure first

### 1.1 The loop

```mermaid
flowchart LR
    M["1. Measure the baseline"] --> G["2. Find the bottleneck"]
    G --> B["3. Choose the smallest building block"]
    B --> L["4. Set the Docker limits"]
    L --> R["5. Measure again"]
    R --> D{"Did the bottleneck move?"}
    D -- yes --> G
    D -- no --> C["6. Record and stop"]
```

A building block enters a project only if a **measurement** shows it solves a problem. Adding Kafka "because it scales" is not architecture, it is decoration. The question to ask before every tool:

1. Which figure proves the problem? (p95, error rate, CPU, IOPS, queue depth)
2. What is the smallest building block that can move this figure?
3. What is its cost in RAM, CPU, disk and complexity?
4. How will I know whether it worked or failed?
5. When should I stop it or remove it?

### 1.2 Three levels of evidence

We keep the grid from `CATALOG.md` and `REAL-WORLD-CASES.md`:

| Level | What we can say | Example in this lab |
|---|---|---|
| **Measured** | An observed figure, on a date, under a given load and limits | "p95 = 180 ms at 50 req/s, with PostgreSQL limited to 2 GB" |
| **Documented** | A fact read in a verified official source | "k6 v2.4.0 deprecates the Prometheus remote-write output" |
| **Assumption** | An expectation not yet measured | "2 GB is enough for PostgreSQL for this dataset" |

The RAM and CPU estimates in this document are all **assumptions**. They become figures only after `docker stats` and a known load.

### 1.3 What we record in each session

One `measurements/YYYY-MM-DD-project.md` file per session, with:

- the exact version of each tool and the image digest;
- the Docker limits applied;
- the k6 scenario and its file;
- p50, p95, p99, throughput, error rate;
- the bottleneck metrics (CPU, RAM, IOPS, connections, queue size);
- what was added, what was removed, and why;
- the decision: keep, remove, or re-measure.

---

## 2. Map of the lab toolbox

```mermaid
flowchart TB
    subgraph Charge["Generate pressure"]
        K6["k6"]
    end
    subgraph Network["Inject latency and failures"]
        TP["Toxiproxy"]
        PU["Pumba"]
    end
    subgraph Orch["Orchestrate"]
        K3D["k3d"]
        KIND["kind"]
    end
    subgraph Cloud["Emulate the cloud"]
        LS["LocalStack"]
        MOT["moto"]
    end
    subgraph Msg["Messaging"]
        KAF["Kafka"]
        RAB["RabbitMQ"]
        NAT["NATS"]
    end
    subgraph Data["Data"]
        PG["PostgreSQL + pg_partman / Citus"]
        RD["Redis or Valkey"]
    end
    subgraph Obj["Object storage"]
        SFS["SeaweedFS"]
        MIO["MinIO (archive)"]
    end
    subgraph Obs["Observe"]
        OTC["OpenTelemetry Collector"]
        PROM["Prometheus"]
        GRAF["Grafana"]
        TRA["Jaeger or Tempo"]
    end
    subgraph Chaos["Chaos"]
        CM["Chaos Mesh"]
        LIT["Litmus"]
    end

    K6 --> TP
    K6 --> K3D
    TP --> K3D
    K3D --> CM
    LS --> KAF
    LS --> MOT
    KAF --> OTC
    RAB --> OTC
    NAT --> OTC
    PG --> OTC
    RD --> OTC
    SFS --> OTC
    OTC --> PROM
    OTC --> TRA
    PROM --> GRAF
    TRA --> GRAF
```

This map is a **menu**, not a stack to install. A normal session uses three to six building blocks, not twenty.

### 2.1 Which tool for which problem

| Measured problem | Minimal tool | Do not use it if |
|---|---|---|
| API throughput and latency | k6 | there is no baseline |
| Network latency, cut, bandwidth | Toxiproxy | you want a real firewall |
| Docker container failure | Pumba | you are already in Kubernetes |
| Light local Kubernetes | k3d | you do not need orchestration |
| Upstream-aligned Kubernetes | kind | you just want a container |
| Emulated Lambda, SQS, SNS, S3, DynamoDB | LocalStack or moto | you want to model the real AWS cost |
| Replayable event log | Kafka | a simple queue is enough |
| Work queues with acknowledgements and routing | RabbitMQ | you need to replay months of events |
| Light and fast pub/sub | NATS | you need long-term storage |
| Cache, locks, data structures | Redis or Valkey | it becomes a source of truth |
| Relational database, SQL queries | PostgreSQL | you have not yet measured the need to partition |
| Table too large for RAM | declarative PostgreSQL + pg_partman | the table fits in memory |
| Multi-node sharding | Citus | a single node is enough |
| S3-compatible object storage | SeaweedFS | you want a backup |
| Correlated traces, metrics, logs | OTel + Prometheus + Grafana + Jaeger/Tempo | you do not keep data long enough to conclude |
| Controlled failures in Kubernetes | Chaos Mesh | you have no defined stable state |

---

## 3. The tool sheets

Each sheet follows the same format: role, verified version, estimated resource, Docker limits, security, and when to do without it. The links are gathered in the log in §8.

### 3.1 k6 — load generation

- **Role**: script an HTTP, WebSocket or gRPC load in JavaScript, with scenarios (ramp-up, spike, plateau, soak) and failure thresholds. It is the simplest tool for measuring a NestJS API.
- **Verified version**: `v2.4.0`, released on 12 November 2026. Page: <https://github.com/grafana/k6/releases/latest>. Documentation: <https://grafana.com/docs/k6/latest/>.
- **What it solves**: prove that a throughput or latency holds, and from what point they break.
- **When not to use it**: to test a graphical interface, to measure search relevance, or without knowing what to measure. k6 generates load; it does not say where the bottleneck is.
- **Resources (assumption, not measured)**: 30–80 MB idle, 100–500 MB under load; CPU proportional to the number of virtual users.
- **Suggested Docker limits**: `--cpus 1.5 --memory 512m --memory-swap 512m`, `pids_limit 256`.
- **Security**: host allowlist, capped duration and number of VUs, abort thresholds, OpenTelemetry output rather than the deprecated outputs.
- **Recent verified note**: in `v2.4.0`, the InfluxDB and `experimental-prometheus-rw` outputs are **deprecated** and slated to disappear in k6 v3. The page recommends the OpenTelemetry output. Might as well wire up OTel from the first test.

Example of a guardrail in a k6 script:

```javascript
import http from 'k6/http';
import { check, sleep } from 'k6';

const ALLOWED = (__ENV.LABO_ALLOWED_HOSTS || '127.0.0.1,localhost').split(',');
const BASE = __ENV.LABO_BASE_URL || 'http://127.0.0.1:3000';

function hostOf(url) {
  return String(url)
    .replace(/^https?:\/\//, '')
    .split('/')[0]
    .split(':')[0];
}

if (!ALLOWED.includes(hostOf(BASE))) {
  throw new Error(`Target rejected by the allowlist: ${hostOf(BASE)}`);
}

export const options = {
  scenarios: {
    ramp: {
      executor: 'ramping-arrival-rate',
      startRate: 5,
      timeUnit: '1s',
      stages: [
        { target: 25, duration: '2m' },
        { target: 25, duration: '5m' },
        { target: 0, duration: '1m' },
      ],
      preAllocatedVUs: 20,
      maxVUs: 80,
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<500'],
  },
};

export default function () {
  const res = http.get(`${BASE}/health`);
  check(res, { 'status 200': (r) => r.status === 200 });
  sleep(1);
}
```

Run with a hard bound:

```bash
timeout --signal=INT --kill-after=60s 30m k6 run script.js
```

### 3.2 Toxiproxy — network latency and failures

- **Role**: a TCP proxy placed between the client and the service, or between the service and its dependency. It adds latency, jitter, cuts the connection, limits bandwidth, or returns errors. It is the most readable way to simulate an imperfect network without touching the host.
- **Verified version**: `v2.13.0`, released on 14 October 2026. Page: <https://github.com/Shopify/toxiproxy/releases/latest>.
- **What it solves**: prove that a timeout, a retry or a circuit breaker really works when the dependency slows down or falls.
- **When not to use it**: as a firewall, as a security tool, or between production and its database.
- **Resources (assumption, not measured)**: 10–20 MB idle, 20–50 MB with many connections; low CPU.
- **Suggested Docker limits**: `--cpus 0.5 --memory 128m --memory-swap 128m`, `pids_limit 128`.
- **Security**: since `v2.13.0`, optional bearer token authentication exists via `TOXIPROXY_AUTH_TOKEN`. Enable it, and never expose the control API on anything other than `127.0.0.1`.
- **Good habit**: first measure the real latency, then add just enough toxic to cross the observed threshold. Do not set 5 seconds "to be safe".

### 3.3 Pumba — chaos at the Docker level

- **Role**: inject failures into Docker containers: stop, restart, pause, network latency via `tc`, packet loss, CPU or memory stress. Useful when you do not have Kubernetes.
- **Verified version**: `1.6.0`, released on 5 November 2026. Page: <https://github.com/alexei-led/pumba/releases/latest>.
- **What it solves**: check that a service survives a neighbor's death, and that the client retries correctly.
- **When not to use it**: to test production, or without observability to see the effect.
- **Resources (assumption, not measured)**: 15–30 MB idle, 30–60 MB during an experiment; low CPU.
- **Suggested Docker limits**: `--cpus 0.5 --memory 128m --memory-swap 128m`.
- **Security**: Pumba needs access to the Docker daemon. Run it with an explicit scope of container names, never with a pattern that could touch a production container. Prefer `--label` or a list of names from the `labo` project.

### 3.4 k3d — light local Kubernetes

- **Role**: run k3s (minimal Kubernetes) in Docker. Perfect for testing manifests, probes, resource limits, a simple autoscaler, or Chaos Mesh without installing a cluster on the host.
- **Verified version**: `v5.9.0`, released on 2 June 2026. Page: <https://github.com/k3d-io/k3d/releases/latest>. Documentation: <https://k3d.io/stable/>. The documentation page reminds that k3d requires Docker and recommends at least Docker `20.10.5`.
- **What it solves**: reproduce the behavior of a Kubernetes deployment (restarts, readiness, quotas) on a single machine.
- **When not to use it**: if a single container is enough, or if you do not want to learn Kubernetes. It is not a production cluster.
- **Resources (assumption, not measured)**: a single k3s node starts around 400–800 MB, then 1.5–3 GB depending on the loads; variable CPU.
- **Suggested Docker limits**: after creation, cap the node container with `docker update --cpus 2 --memory 4g k3d-...`. Inside the cluster, set a `ResourceQuota` and `LimitRange`s on the test namespace.
- **Security**: dedicated Docker network, Kubernetes API not exposed to the Internet, separate `kubeconfig`, no `hostPath` to production folders. Do not mount the host's Docker socket in a pod.

### 3.5 kind — upstream-aligned Kubernetes

- **Role**: run Kubernetes in Docker containers with the official `kindest/node` images. It is the reference for testing what Kubernetes itself does and for CI.
- **Verified version**: `v0.33.0`, released on 26 August 2026; the default image is `kindest/node:v1.37.0`. Page: <https://github.com/kubernetes-sigs/kind/releases/latest>. Documentation: <https://kind.sigs.k8s.io/docs/user/quick-start/>.
- **What it solves**: a cluster very close to upstream, reproducible, with explicit node versions.
- **When not to use it**: on a lab machine where k3d is enough, or at the same time as k3d.
- **Resources (assumption, not measured)**: 500 MB to 1 GB per node idle, 1.5–3 GB under load.
- **Suggested Docker limits**: same approach as k3d, cap the node container (`docker update --cpus 2 --memory 4g`). A single node for the lab.
- **Security**: identical to k3d. Pin the image by digest, as the release page recommends.

### 3.6 LocalStack — AWS emulation

- **Role**: emulate AWS services locally: Lambda, SQS, SNS, S3, DynamoDB, and many others. It is the fastest way to test NestJS code that uses the AWS SDK without a cloud account.
- **Verified version**: `v4.14.0`, released on 26 February 2026. Page: <https://github.com/localstack/localstack/releases/latest>. Documentation: <https://docs.localstack.cloud/>.
- **Important state verified on 1 December 2026**: the GitHub repository `localstack/localstack` is **archived as of 23 March 2026** and read-only. The last version published on GitHub is therefore `v4.14.0`. The documentation stays online. Using LocalStack for the lab is still possible, but you must **pin the version**, not rely on future fixes, and plan an exit gate.
- **Verified alternative**: `moto` `5.2.6`, released on 23 November 2026, for Python tests and some emulators. Page: <https://github.com/getmoto/moto/releases/latest>. For a NestJS/TypeScript API, LocalStack remains closer to the real SDK, but moto is a fallback option.
- **What it solves**: test SQS/SNS/S3/DynamoDB/Lambda integrations without real network latency or cloud cost.
- **When not to use it**: to predict the real latency, throughput or cost of AWS. LocalStack emulates the API, not AWS performance.
- **Resources (assumption, not measured)**: 200–400 MB idle, 700 MB to 1.8 GB depending on the services enabled.
- **Suggested Docker limits**: `--cpus 2 --memory 2g --memory-swap 2g`, `pids_limit 512`.
- **Security**: fake AWS credentials, no real credentials in the environment, ephemeral volume, no persistence of sensitive data, API port on `127.0.0.1`.

### 3.7 Kafka — replayable event log

- **Role**: store an ordered, durable and replayable stream of events, with consumers that advance at their own pace. It is the building block of event-driven architectures and change data capture.
- **Verified version**: `4.4.0`, released on 22 October 2026. Page: <https://kafka.apache.org/community/downloads/>. The page gives the Docker image `apache/kafka:4.4.0`.
- **What it solves**: decouple producers and consumers, absorb a spike, replay after an incident, feed several consumers.
- **When not to use it**: as a transactional database, or for simple background work that a RabbitMQ queue is enough to handle.
- **Resources (assumption, not measured)**: 600 MB to 1 GB idle, 1.2–1.8 GB under load with a 1 GB Java heap.
- **Suggested Docker limits**: `--cpus 2 --memory 2g --memory-swap 2g`, `pids_limit 512`. Set `KAFKA_HEAP_OPTS=-Xmx1g -Xms512m`.
- **Security**: a single KRaft broker for the lab, no public exposure, authentication if multiple clients, short retention (`retention.ms` of a few hours), disk capped by retention.
- **Note**: Kafka 4.x runs in KRaft mode, without ZooKeeper. It is simpler for a lab, but you must read the version documentation before copying an old configuration.

### 3.8 Redpanda — Kafka-compatible alternative (archive)

- **Role**: a Kafka API-compatible broker, written in C++, with a single binary and no JVM. Useful when you want to test Kafka code with fewer moving parts.
- **Verified version**: `v26.2.2`, released on 22 August 2026. Page: <https://github.com/redpanda-data/redpanda/releases/latest>.
- **Important state verified on 1 December 2026**: the GitHub repository is **archived as of 12 November 2026** and read-only. The release page indicates that this is the last version published on GitHub and points to the Redpanda documentation for what follows.
- **Decision for the lab**: use **Kafka 4.4.0** as the main choice, because it is maintained. Keep Redpanda `v26.2.2` only if a project was already written for it, with the version pinned.
- **Resources (assumption, not measured)**: 500 MB to 1 GB idle, 1–1.8 GB under load.
- **Suggested Docker limits**: `--cpus 2 --memory 2g --memory-swap 2g`.
- **Security**: internal network, no public exposure, short retention.

### 3.9 RabbitMQ — work queues and routing

- **Role**: message queues with acknowledgements, exchange-based routing, priorities, dead letters and work queues. Very readable for learning retries and dead letters.
- **Verified version**: `4.4.1`, released on 16 November 2026. Page: <https://github.com/rabbitmq/rabbitmq-server/releases/latest>.
- **What it solves**: distribute tasks, decouple a producer from a slow consumer, handle failures with a dead-letter queue.
- **When not to use it**: when you need to replay a stream from the beginning or keep a durable log for several days; Kafka is then more suitable.
- **Resources (assumption, not measured)**: 100–250 MB idle, 300–800 MB under load.
- **Suggested Docker limits**: `--cpus 1 --memory 1g --memory-swap 1g`, `pids_limit 512`.
- **Security**: version `4.4.x` requires at least Erlang 27 according to the release notes. Change the default password, remove the remote `guest` user, do not expose the admin console, enable TLS if multiple machines.
- **Version note**: the `4.4` series is a maintenance release; read the `4.4.0` notes before migrating.

### 3.10 NATS — lightweight messaging

- **Role**: very lightweight pub/sub, with JetStream for persistence and acknowledgements. Ideal for real time, notifications and small services.
- **Verified version**: `v2.15.3`, released on 11 November 2026. Page: <https://github.com/nats-io/nats-server/releases/latest>.
- **What it solves**: broadcast an event to several subscribers with very low latency, without the weight of a Kafka cluster.
- **When not to use it**: as long-term storage or as a database.
- **Resources (assumption, not measured)**: 20–50 MB idle, 50–200 MB with JetStream.
- **Suggested Docker limits**: `--cpus 0.5 --memory 512m --memory-swap 512m`.
- **Security**: enable authentication, do not expose the monitoring port, cap the size of JetStream and its retention.

### 3.11 Redis or Valkey — cache and data structures

- **Role**: cache, counters, locks, light queues, sorted sets, simple geolocation. Redis is the historical reference; Valkey is the open source fork under the Linux Foundation.
- **Verified versions**: Redis `8.12.0`, released on 22 November 2026, page <https://github.com/redis/redis/releases/latest>. Valkey `9.2.1`, page dated 26 November 2026 (release notes of 25 November 2026), page <https://github.com/valkey-io/valkey/releases/latest>.
- **What it solves**: avoid repeated reads to the database, maintain an atomic counter, place a short lock.
- **When not to use it**: as a source of truth, to store large objects, or without an eviction policy.
- **Resources (assumption, not measured)**: 30–80 MB idle, 100–400 MB depending on the dataset.
- **Suggested Docker limits**: `--cpus 1 --memory 512m --memory-swap 512m`. Set `maxmemory` to 256–384 MB and an explicit policy (`allkeys-lru` for a cache, `noeviction` for locks).
- **Security**: password, no public access, no dangerous command exposed, disposable data.
- **Choice**: for an open source repository aimed at young developers, Valkey avoids Redis licensing questions. To understand historical articles, Redis remains the reference. The two are similar for the lab; choose one and write it in the project's ADR.

### 3.12 PostgreSQL — relational database and partitioning

- **Role**: the source-of-truth database of the projects. Transactions, constraints, indexes, SQL queries, and native declarative partitioning when a table becomes too large.
- **Verified version**: PostgreSQL `19.0`, released on 19 November 2026. Versions page: <https://www.postgresql.org/support/versioning/>. Partitioning documentation: <https://www.postgresql.org/docs/current/ddl-partitioning.html>.
- **What it solves**: data consistency and most relational needs before thinking about distributing.
- **When to partition**: the PostgreSQL documentation gives a useful order of magnitude: partitioning becomes interesting when a table exceeds the physical memory of the server. It is not an absolute rule, but it is a good starting point for measurement.
- **Partitioning tools**:
  - `pg_partman` `v5.5.1`, released on 17 November 2026, page <https://github.com/pgpartman/pg_partman/releases/latest>. It automates the creation and removal of partitions.
  - `Citus` `v14.3.0`, released on 23 October 2026, page <https://github.com/citusdata/citus/releases/latest>. It adds sharding and distribution. The release note mentions fixes on PostgreSQL 16 to 18; compatibility with PostgreSQL 19 is **not verified** in this document. Test before combining the two.
- **Resources (assumption, not measured)**: 100–250 MB idle, 400 MB to 1.5 GB under load. With `shared_buffers` at 256–512 MB.
- **Suggested Docker limits**: `--cpus 2 --memory 2g --memory-swap 2g`, `pids_limit 512`.
- **Security**: strong password, `scram-sha-256`, no `trust`, listen on the Docker network only, disposable lab backup. Never mount a production volume.
- **Partitioning**: start with a table partitioned by date or by hash, with a small number of partitions. The PostgreSQL documentation reminds that too many partitions increase planning time and memory. Measure before adding more.

### 3.13 MinIO — S3-compatible object storage (archive)

- **Role**: S3-compatible object storage, very handy for testing uploads, presigned URLs and file processing.
- **Verified version**: last release `RELEASE.2025-10-15T17-29-55Z`, published on 16 October 2025. Page: <https://github.com/minio/minio/releases/latest>.
- **Important state verified on 1 December 2026**: the GitHub repository is **archived as of 25 April 2026** and read-only. The last published version is a security fix (privilege escalation via session policy bypass in service accounts and STS). Using this version requires pinning it and accepting the absence of future fixes.
- **Decision for the lab**: do not make it the default choice of a new open source project. Keep it to reproduce an existing project, with the version pinned and a clear warning.
- **Verified alternative**: SeaweedFS `4.56`, released on 30 November 2026, page <https://github.com/seaweedfs/seaweedfs/releases/latest>. It provides an S3 gateway and remains maintained. The exact compatibility with each SDK must be tested on the routes used, not assumed.
- **Resources (assumption, not measured)**: 100–200 MB idle, 200–500 MB under load.
- **Suggested Docker limits**: `--cpus 1 --memory 1g --memory-swap 1g`.
- **Security**: fake credentials, port on `127.0.0.1`, no public bucket, disposable volume.

### 3.14 OpenTelemetry Collector — the telemetry gateway

- **Role**: receive traces, metrics and logs (often in OTLP), process them (batch, filtering, sampling) and export them to Prometheus, Jaeger, Tempo or another backend.
- **Verified version**: `v0.166.0` / `v1.72.0`, released on 23 November 2026. Page: <https://github.com/open-telemetry/opentelemetry-collector/releases/latest>. Documentation: <https://opentelemetry.io/docs/collector/>.
- **What it solves**: avoid each service talking directly to each backend; centralize batching, retries and sampling.
- **When not to use it**: for a single service and a single backend, the OTel documentation reminds that a direct export is often enough to start. The collector becomes useful when there are several services or several backends.
- **Resources (assumption, not measured)**: 40–100 MB idle, 100–300 MB under load.
- **Suggested Docker limits**: `--cpus 1 --memory 512m --memory-swap 512m`.
- **Security**: OTLP receiver on the internal network only, no public port, bounded memory and queues, no personal data in attributes.

### 3.15 Prometheus — metrics

- **Role**: collect and store time series, query with PromQL, alert. It is the lab's numerical memory.
- **Verified version**: `v3.16.0`, released on 4 November 2026 (page dated 5 November 2026). Page: <https://github.com/prometheus/prometheus/releases/latest>. Documentation: <https://prometheus.io/docs/introduction/overview/>.
- **What it solves**: see the evolution of CPU, RAM, queues, errors and latencies during the load.
- **When not to use it**: for per-unit billing; the Prometheus documentation says so explicitly, it is not a 100% exact system.
- **Resources (assumption, not measured)**: 150–300 MB idle, 300–800 MB with short retention.
- **Suggested Docker limits**: `--cpus 1 --memory 1g --memory-swap 1g`. Retention `48h` to `7d` and a size cap (`--storage.tsdb.retention.size`).
- **Security**: interface on `127.0.0.1`, no public access, reasonable scrape interval (15 s or more), no explosive metric cardinality.

### 3.16 Grafana — dashboards

- **Role**: visualize Prometheus metrics and Jaeger/Tempo traces, compare two sessions, share a screenshot.
- **Verified version**: `v13.3.2`, released on 24 November 2026. Page: <https://github.com/grafana/grafana/releases/latest>.
- **What it solves**: make visible what raw numbers hide.
- **When not to use it**: to replace a measurement or to expose data outside.
- **Resources (assumption, not measured)**: 100–200 MB idle, 200–400 MB under load.
- **Suggested Docker limits**: `--cpus 0.5 --memory 512m --memory-swap 512m`.
- **Security**: strong admin password, anonymous access disabled, interface on `127.0.0.1`, no unverified plugin.

### 3.17 Jaeger or Tempo — distributed traces

- **Role**: store and display the traces of a request that crosses several services. Essential as soon as you move from the monolith to microservices.
- **Verified versions**: Jaeger `v2.23.0`, released on 5 November 2026, page <https://github.com/jaegertracing/jaeger/releases/latest>. Tempo `v3.1.1`, released on 21 October 2026, page <https://github.com/grafana/tempo/releases/latest>.
- **What it solves**: see where the time went and which service failed, instead of guessing.
- **When not to use it**: for a single service without dependencies; logs and metrics are often enough.
- **Resources (assumption, not measured)**: 150–300 MB idle, 300–800 MB under load.
- **Suggested Docker limits**: `--cpus 1 --memory 1g --memory-swap 1g`.
- **Security**: receiver on the internal network, interface on `127.0.0.1`, short retention, sampling so as not to store all traces.
- **Choice**: Jaeger is the simplest for getting started and for comparison with historical articles. Tempo integrates well with Grafana and object storage. Choose a single trace backend per session.

### 3.18 Chaos Mesh — chaos in Kubernetes

- **Role**: inject failures into a Kubernetes cluster: pod loss, network latency, partition, HTTP error, CPU or memory stress, IO. The experiments are declarative and are cleaned up with the cluster.
- **Verified version**: `v2.8.9`, released on 28 November 2026. Page: <https://github.com/chaos-mesh/chaos-mesh/releases/latest>.
- **What it solves**: prove that a distributed system survives the loss of a pod, a node or a network link.
- **When not to use it**: without a defined stable state, without observability, or on a cluster that serves something other than the lab.
- **Resources (assumption, not measured)**: 200–400 MB idle for the controller + dashboard + daemon set, 300–700 MB during an experiment.
- **Suggested Docker limits**: cap the k3d cluster at `--cpus 2 --memory 4g`, and set a `ResourceQuota` for the `chaos` namespace.
- **Security**: the chaos daemon needs privileges in the cluster node. It must stay **inside** the k3d container, never on the host. The Chaos Mesh dashboard is not publicly exposed.
- **Verified version note**: starting with `v2.8.9`, the chart images are pulled from `cr.chaos-mesh.dev` by default; the note explains how to revert to `ghcr.io` with `images.registry=ghcr.io`. Pin the versions.

### 3.19 Litmus — chaos alternative (heavy)

- **Role**: a chaos engineering platform for Kubernetes, with a control center, experiments and reports.
- **Verified version**: `3.33.0`, released on 15 October 2026. Page: <https://github.com/litmuschaos/litmus/releases/latest>.
- **What it solves**: organize chaos campaigns and keep a history.
- **When not to use it**: on a single lab machine where you just want to kill a pod. Chaos Mesh is lighter and enough. Litmus adds several services, a database and an interface, which costs a lot of RAM.
- **Resources (assumption, not measured)**: 700 MB to 1.2 GB idle, 1.5–2.5 GB in a campaign.
- **Suggested Docker limits**: if really used, `--cpus 2 --memory 2g` for the whole, and a dedicated namespace.
- **Security**: do not expose the portal, network isolation, no campaign on a cluster shared with other projects.

---

## 4. Profiles, budget and ceilings

We never start everything. Three profiles cover the needs, from the simplest to the heaviest. Each profile fits under the ceiling of 9 GB of RAM and 4 cores.

### 4.1 The three profiles

| Profile | Content | Added ceilings | Expected RSS (assumption) |
|---|---|---:|---:|
| **A — API and database** | k6, Toxiproxy, PostgreSQL, Redis, OTel, Prometheus, Grafana | about 5.2 GB | 2–3 GB |
| **B — events** | Profile A + a single broker (Kafka **or** RabbitMQ **or** NATS) + LocalStack | about 9 GB | 4–6 GB |
| **C — Kubernetes and chaos** | k3d (one node), Chaos Mesh, OTel, Prometheus, Grafana, k6 | about 8 GB | 4–6 GB |

> **Rule**: one profile at a time. Profile B takes only **one** broker. Profile C starts neither LocalStack nor a second cluster. If a project needs two heavy building blocks, we do two sessions, not a single bigger one.

### 4.2 Summary table of estimates

**Engineering assumptions, not measured on this lab machine.** To be replaced by `docker stats` and cgroup counters. The Docker ceilings are maximums, not reservations.

| Component | Verified version | Idle (estimate) | Load (estimate) | `--cpus` | `--memory` |
|---|---|---:|---:|---:|---:|
| k6 | 2.4.0 | 30–80 MB | 100–500 MB | 1.5 | 512m |
| Toxiproxy | 2.13.0 | 10–20 MB | 20–50 MB | 0.5 | 128m |
| Pumba | 1.6.0 | 15–30 MB | 30–60 MB | 0.5 | 128m |
| k3d (single node) | 5.9.0 | 400–800 MB | 1.5–3 GB | 2 | 4g |
| kind (single node) | 0.33.0 | 500 MB–1 GB | 1.5–3 GB | 2 | 4g |
| LocalStack | 4.14.0 | 200–400 MB | 700 MB–1.8 GB | 2 | 2g |
| moto | 5.2.6 | 50–120 MB | 100–300 MB | 0.5 | 512m |
| Kafka (1 KRaft broker) | 4.4.0 | 600 MB–1 GB | 1.2–1.8 GB | 2 | 2g |
| Redpanda | 26.2.2 | 500 MB–1 GB | 1–1.8 GB | 2 | 2g |
| RabbitMQ | 4.4.1 | 100–250 MB | 300–800 MB | 1 | 1g |
| NATS | 2.15.3 | 20–50 MB | 50–200 MB | 0.5 | 512m |
| Redis / Valkey | 8.12.0 / 9.2.1 | 30–80 MB | 100–400 MB | 1 | 512m |
| PostgreSQL | 19.0 | 100–250 MB | 400 MB–1.5 GB | 2 | 2g |
| pg_partman | 5.5.1 | included | included | — | — |
| Citus | 14.3.0 | 200–400 MB | 500 MB–1.5 GB | 2 | 2g |
| MinIO (archive) | RELEASE.2025-10-15 | 100–200 MB | 200–500 MB | 1 | 1g |
| SeaweedFS | 4.56 | 100–250 MB | 200–600 MB | 1 | 1g |
| OTel Collector | 0.166.0 | 40–100 MB | 100–300 MB | 1 | 512m |
| Prometheus | 3.16.0 | 150–300 MB | 300–800 MB | 1 | 1g |
| Grafana | 13.3.2 | 100–200 MB | 200–400 MB | 0.5 | 512m |
| Jaeger | 2.23.0 | 150–300 MB | 300–800 MB | 1 | 1g |
| Tempo | 3.1.1 | 150–300 MB | 300–800 MB | 1 | 1g |
| Chaos Mesh | 2.8.9 | 200–400 MB | 300–700 MB | — | in k3d |
| Litmus | 3.33.0 | 700 MB–1.2 GB | 1.5–2.5 GB | — | 2g |

### 4.3 The session ceiling

Whatever the sum of the ceilings, the entire session must never exceed:

- **4 cores** of cumulative CPU;
- **9 GB** of cumulative RAM;
- **25 GB** of disk;
- **2 hours** of duration by default.

The watchdog and the `timeout` are there for that. A per-container ceiling does not protect you if you start twenty containers: you also need a session ceiling.

---

## 5. The reference compose

This skeleton shows good practices. It is not to be run as is: the images and tags must be verified on the registry, and each service needs its own settings.

> **Image names and tags**: the software versions are verified, but the exact image names and tags on Docker Hub or GHCR are not in this document, except when the official page gives them (for example `apache/kafka:4.4.0`). The values below are examples to re-check on the registry, then pin by digest.

```yaml
name: labo

services:
  postgres:
    image: postgres:19
    cpus: "2.0"
    mem_limit: 2g
    memswap_limit: 2g
    pids_limit: 512
    environment:
      POSTGRES_PASSWORD: ${LABO_PG_PASSWORD:?disposable_password_required}
      POSTGRES_DB: labo
    volumes:
      - pgdata:/var/lib/postgresql/data
    networks: [labo]
    restart: "no"
    logging:
      driver: json-file
      options:
        max-size: "10m"
        max-file: "3"

  redis:
    image: valkey/valkey:9
    cpus: "1.0"
    mem_limit: 512m
    memswap_limit: 512m
    pids_limit: 256
    command: ["valkey-server", "--maxmemory", "384mb", "--maxmemory-policy", "allkeys-lru"]
    networks: [labo]
    restart: "no"
    logging:
      driver: json-file
      options:
        max-size: "10m"
        max-file: "3"

  toxiproxy:
    image: shopify/toxiproxy:2.13.0
    cpus: "0.5"
    mem_limit: 128m
    memswap_limit: 128m
    pids_limit: 128
    networks: [labo]
    restart: "no"

  otel:
    image: otel/opentelemetry-collector-contrib:0.166.0
    cpus: "1.0"
    mem_limit: 512m
    memswap_limit: 512m
    networks: [labo]
    restart: "no"

  prometheus:
    image: prom/prometheus:v3.16.0
    cpus: "1.0"
    mem_limit: 1g
    memswap_limit: 1g
    command:
      - "--config.file=/etc/prometheus/prometheus.yml"
      - "--storage.tsdb.retention.time=48h"
      - "--storage.tsdb.retention.size=4GB"
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml:ro
      - promdata:/prometheus
    networks: [labo]
    restart: "no"

  grafana:
    image: grafana/grafana:13.3.2
    cpus: "0.5"
    mem_limit: 512m
    memswap_limit: 512m
    environment:
      GF_SECURITY_ADMIN_PASSWORD: ${LABO_GRAFANA_PASSWORD:?disposable_password_required}
      GF_AUTH_ANONYMOUS_ENABLED: "false"
    ports:
      - "127.0.0.1:3001:3000"
    networks: [labo]
    restart: "no"

volumes:
  pgdata:
  promdata:

networks:
  labo:
    name: labo
```

### 5.1 The compose security rules

- `restart: "no"` everywhere: a lab container does not restart on its own after a stop.
- `memswap_limit` equal to `mem_limit`: no surprise swap, no disk quietly filling up.
- `pids_limit`: prevents a local fork bomb from saturating the host.
- Logs with `max-size` and `max-file`: an infinite log is a full disk.
- `ports` only on `127.0.0.1` for interfaces.
- Named network `labo`: production is on other networks.
- No `privileged`, no `network_mode: host`, no mounting of `/var/run/docker.sock` in the application.
- For databases, `read_only: true` is not always possible; in that case, mount only the necessary volumes and a `tmpfs` for `/tmp`.

### 5.2 Limits inside Kubernetes

Docker caps the nodes. Kubernetes must also cap the pods. An example of `ResourceQuota` and `LimitRange` for the test namespace:

```yaml
apiVersion: v1
kind: ResourceQuota
metadata:
  name: labo-quota
  namespace: labo
spec:
  hard:
    requests.cpu: "2"
    requests.memory: 3Gi
    limits.cpu: "3"
    limits.memory: 4Gi
    pods: "15"
---
apiVersion: v1
kind: LimitRange
metadata:
  name: labo-limits
  namespace: labo
spec:
  limits:
    - type: Container
      default:
        cpu: "500m"
        memory: "512Mi"
      defaultRequest:
        cpu: "100m"
        memory: "128Mi"
      max:
        cpu: "1"
        memory: "1Gi"
```

These values are a starting point, not a truth. They are tuned after observing the pods with `kubectl top`.

---

## 6. Safety and shutdown scripts

The scripts below are **templates**. They are not executed in this document. Make them executable only at the time of the session, and re-read them before use.

### 6.1 `labo-window.sh` — time window

```bash
#!/usr/bin/env bash
set -euo pipefail

hour=$(date +%H)
case "$hour" in
  01|02|03|04) ;;
  *)
    echo "Refused: outside the 01:00-05:00 window (current hour: $hour)"
    exit 1
    ;;
esac

if [ "${LABO_WINDOW_ACK:-}" != "yes" ]; then
  echo "Refused: set LABO_WINDOW_ACK=yes after checking production peaks"
  exit 1
fi

echo "Window OK"
```

### 6.2 `labo-preflight.sh` — resource margin

```bash
#!/usr/bin/env bash
set -euo pipefail

need_ram_mb=${LABO_MIN_FREE_RAM_MB:-10240}
need_disk_mb=${LABO_MIN_FREE_DISK_MB:-61440}
max_load=${LABO_MAX_LOAD1:-2}

free_ram_mb=$(awk '/MemAvailable/ { print int($2 / 1024) }' /proc/meminfo)
load1=$(awk '{ print $1 }' /proc/loadavg)
disk_mb=$(df -Pm /var/lib/docker | awk 'NR == 2 { print $4 }')

if [ "$free_ram_mb" -lt "$need_ram_mb" ]; then
  echo "Refused: free RAM ${free_ram_mb} MB < ${need_ram_mb} MB"
  exit 1
fi

if [ "$(printf '%.0f' "$load1")" -gt "$max_load" ]; then
  echo "Refused: load1 ${load1} > ${max_load}"
  exit 1
fi

if [ "$disk_mb" -lt "$need_disk_mb" ]; then
  echo "Refused: free disk ${disk_mb} MB < ${need_disk_mb} MB"
  exit 1
fi

echo "OK: RAM ${free_ram_mb} MB, load1 ${load1}, disk ${disk_mb} MB"
```

### 6.3 `labo-lock.sh` — session lock

```bash
#!/usr/bin/env bash
set -euo pipefail

lock=/tmp/labo.lock
if [ -e "$lock" ]; then
  echo "Refused: a lab session is already marked active ($lock)"
  exit 1
fi

printf 'pid=%s date=%s\n' "$$" "$(date -Is)" > "$lock"
echo "Lock set: $lock"
```

`labo-lock.sh` does not remove the lock itself: it just exits after setting it. It is the **session script** that must guarantee removal, even in case of error, with a `trap`:

```bash
trap 'docker compose -p labo down --remove-orphans -v >/dev/null 2>&1 || true; rm -f /tmp/labo.lock' EXIT
```

### 6.4 `labo-watchdog.sh` — watchdog and automatic shutdown

```bash
#!/usr/bin/env bash
set -euo pipefail

deadline=${LABO_DEADLINE:-$(date -d 'today 05:00' +%s)}

while [ "$(date +%s)" -lt "$deadline" ]; do
  sleep 60
done

docker compose -p labo down --remove-orphans -v
rm -f /tmp/labo.lock
echo "Automatic shutdown completed"
```

The session script, with double protection:

```bash
#!/usr/bin/env bash
set -euo pipefail

./labo-window.sh
./labo-preflight.sh
./labo-lock.sh
trap 'docker compose -p labo down --remove-orphans -v >/dev/null 2>&1 || true; rm -f /tmp/labo.lock' EXIT

nohup ./labo-watchdog.sh > /tmp/labo-watchdog.log 2>&1 &
timeout --signal=INT --kill-after=60s 2h docker compose -p labo up
```

### 6.5 Cleanup without touching production

```bash
docker compose -p labo down --remove-orphans -v --rmi local
```

And if an orphaned lab container remains:

```bash
docker ps -a --filter "label=com.docker.compose.project=labo" --format '{{.ID}}' \
  | xargs -r docker rm -f
```

What you must **never** do:

```bash
docker system prune -af
docker volume prune -f
docker network prune -f
```

These commands do not distinguish the lab from production. Even with good intentions, they can delete a volume or an image used by a live site.

### 6.6 Disk monitoring during the session

```bash
watch -n 30 'df -h /var/lib/docker; docker system df'
```

If free disk drops below 20 GB, stop the session immediately. A broker or a database that fills the disk can block production.

---

## 7. Measurement recipes by project

Each recipe follows the same logic: a problem, a starting measurement, the smallest building block, then the finishing measurement. The tools are those of §3.

### 7.1 NestJS API and relational database

**Problem**: the API slows down as the number of requests increases. We do not know whether it is the CPU, the database or the connections.

**Starting measurement**:
- k6 with a slow ramp-up, without any specific database limit.
- Prometheus for the container's CPU and RAM.
- `pg_stat_statements` and `EXPLAIN ANALYZE` for slow queries.
- p50, p95, p99, error rate.

**Smallest building block**: an index, a fixed query, a better-tuned connection pool, or a Redis cache. One building block at a time.

**Finishing measurement**: the same figures, with the same load, the same duration and the same limits. If p95 does not move, the building block is removed.

### 7.2 Latency and failure of a dependency

```mermaid
sequenceDiagram
    participant K as k6
    participant T as Toxiproxy
    participant A as NestJS API
    participant D as PostgreSQL
    K->>T: HTTP request
    T->>A: + added latency
    A->>D: SQL query
    D-->>A: rows
    A-->>T: response
    T-->>K: response
```

**Problem**: the dependency slows down or falls. Should the service wait, retry, or respond degraded?

**Starting measurement**: response time and error rate without toxic.

**Smallest building block**: a latency toxic of 100 ms, then 500 ms, then a cut. We observe timeouts, retries and the circuit breaker.

**Finishing measurement**: does the service hold? Does the retry not create a storm? Is the message queue growing? We record the exact threshold where the behavior changes.

### 7.3 Traffic spike (ticketing, e-commerce)

**Problem**: a sudden spike breaks the system, or makes latency explode.

**Starting measurement**: a plateau at a known throughput, then a rapid ramp-up.

**Smallest building block**: a queue to absorb the spike, a cache for hot reads, or a waiting room. We do not add all three.

**Finishing measurement**: is the spike absorbed? How long does the queue take to drain? Does the error rate stay below the threshold? Does the system return to baseline?

### 7.4 Messages and idempotency

**Problem**: a message arrives twice, or a consumer dies in the middle of processing.

**Starting measurement**: a producer that sends a deliberate duplicate, a consumer that falls between the read and the acknowledgement.

**Smallest building block**: an idempotency key, an acknowledgement after processing, a deduplication table, or a dead letter.

**Finishing measurement**: is the duplicate absorbed? Is the message replayed without side effects? Is the dead-letter queue empty or explained?

### 7.5 Kubernetes, readiness and restarts

**Problem**: a pod restarts, but the service does not notice, or sends traffic to a pod that is not ready.

**Starting measurement**: deploy the API in k3d with probes, then kill a pod with Chaos Mesh or Pumba.

**Smallest building block**: a correct readiness probe, a grace period, a disruption budget, or a client-side retry.

**Finishing measurement**: how many requests fail during the restart? In how many seconds does the service return to baseline?

### 7.6 Object storage and large files

**Problem**: uploads fill the disk or saturate bandwidth.

**Starting measurement**: upload files of known size, measure throughput and disk usage.

**Smallest building block**: a size limit, object storage, a presigned URL, or compression. Just one.

**Finishing measurement**: does the disk stay under the ceiling? Is the throughput acceptable? Is the file readable afterwards?

### 7.7 Which building block for which type of project

| Target project | Pressure to simulate | Lab tools | Out of scope for this document |
|---|---|---|---|
| Amazon-style e-commerce | read/write spikes, checkout, queues | k6, PostgreSQL, Redis, Kafka or RabbitMQ, Toxiproxy | search engine, real CDN |
| Ride-hailing like Uber/Yango | geolocation, dispatch, WebSocket | k6 (WebSocket), PostgreSQL, Redis, NATS, Toxiproxy | PostGIS (see `SOURCES.md`), H3 |
| Streaming like Netflix/YouTube | bandwidth, origin, cache | k6, SeaweedFS, Toxiproxy (bandwidth) | real CDN, video encoders |
| Video conferencing like Zoom | latency, jitter, loss, signaling | Toxiproxy, Pumba (netem), k6 (WebSocket) | real WebRTC media (SFU) |
| Chat like Discord/WhatsApp | fan-out, reconnections, queues | NATS or Redis, k6 (WebSocket), Toxiproxy | mobile applications |
| Real-time ML | throughput, queues, timeouts | k6, Toxiproxy, OTel | GPUs and models (no GPU is mentioned in the lab machine's resources) |
| Payments | idempotency, failures, consistency | PostgreSQL, Toxiproxy, Chaos Mesh, k6 | real PSP, PCI compliance |
| Search | index, freshness, relevance | k6, PostgreSQL | search engine (to add after measurement) |
| Ticketing | extreme spike, lock, stock | k6 (spike), PostgreSQL, Redis, Toxiproxy | bots and real queues |

This table is deliberately honest: the lab does not simulate everything. It simulates **the measurable bottleneck** of each project. The rest is added when a measurement justifies it.

---

## 8. Verification log

All the pages below were opened on **1 December 2026** with the page retrieval tool. The versions are those displayed by the official page on that date.

| Tool | Verified link | Version | Release date | Status |
|---|---|---|---|---|
| k6 | <https://github.com/grafana/k6/releases/latest> | 2.4.0 | 12 November 2026 | Verified |
| k6 documentation | <https://grafana.com/docs/k6/latest/> | — | living documentation | Verified |
| Toxiproxy | <https://github.com/Shopify/toxiproxy/releases/latest> | 2.13.0 | 14 October 2026 | Verified |
| Pumba | <https://github.com/alexei-led/pumba/releases/latest> | 1.6.0 | 5 November 2026 | Verified |
| k3d | <https://github.com/k3d-io/k3d/releases/latest> | 5.9.0 | 2 June 2026 | Verified |
| k3d documentation | <https://k3d.io/stable/> | — | living documentation | Verified |
| kind | <https://github.com/kubernetes-sigs/kind/releases/latest> | 0.33.0 | 26 August 2026 | Verified |
| kind documentation | <https://kind.sigs.k8s.io/docs/user/quick-start/> | — | page dated 1 December 2026 | Verified |
| LocalStack | <https://github.com/localstack/localstack/releases/latest> | 4.14.0 | 26 February 2026 | Verified, **repository archived on 23 March 2026** |
| LocalStack documentation | <https://docs.localstack.cloud/> | — | living documentation | Verified |
| moto | <https://github.com/getmoto/moto/releases/latest> | 5.2.6 | 23 November 2026 | Verified |
| Kafka | <https://kafka.apache.org/community/downloads/> | 4.4.0 | 22 October 2026 | Verified |
| Redpanda | <https://github.com/redpanda-data/redpanda/releases/latest> | 26.2.2 | 22 August 2026 | Verified, **repository archived on 12 November 2026** |
| RabbitMQ | <https://github.com/rabbitmq/rabbitmq-server/releases/latest> | 4.4.1 | 16 November 2026 | Verified |
| NATS | <https://github.com/nats-io/nats-server/releases/latest> | 2.15.3 | 11 November 2026 | Verified |
| Redis | <https://github.com/redis/redis/releases/latest> | 8.12.0 | 22 November 2026 | Verified |
| Valkey | <https://github.com/valkey-io/valkey/releases/latest> | 9.2.1 | 26 November 2026 (notes of the 25th) | Verified |
| PostgreSQL | <https://www.postgresql.org/support/versioning/> | 19.0 | 19 November 2026 | Verified |
| PostgreSQL partitioning | <https://www.postgresql.org/docs/current/ddl-partitioning.html> | documentation 19 | living documentation | Verified |
| pg_partman | <https://github.com/pgpartman/pg_partman/releases/latest> | 5.5.1 | 17 November 2026 | Verified |
| Citus | <https://github.com/citusdata/citus/releases/latest> | 14.3.0 | 23 October 2026 | Verified |
| MinIO | <https://github.com/minio/minio/releases/latest> | RELEASE.2025-10-15T17-29-55Z | 16 October 2025 | Verified, **repository archived on 25 April 2026** |
| SeaweedFS | <https://github.com/seaweedfs/seaweedfs/releases/latest> | 4.56 | 30 November 2026 | Verified |
| OTel Collector | <https://github.com/open-telemetry/opentelemetry-collector/releases/latest> | 0.166.0 / 1.72.0 | 23 November 2026 | Verified |
| OTel documentation | <https://opentelemetry.io/docs/collector/> | — | living documentation | Verified |
| Prometheus | <https://github.com/prometheus/prometheus/releases/latest> | 3.16.0 | 4 November 2026 | Verified |
| Prometheus documentation | <https://prometheus.io/docs/introduction/overview/> | — | living documentation | Verified |
| Grafana | <https://github.com/grafana/grafana/releases/latest> | 13.3.2 | 24 November 2026 | Verified |
| Jaeger | <https://github.com/jaegertracing/jaeger/releases/latest> | 2.23.0 | 5 November 2026 | Verified |
| Tempo | <https://github.com/grafana/tempo/releases/latest> | 3.1.1 | 21 October 2026 | Verified |
| Chaos Mesh | <https://github.com/chaos-mesh/chaos-mesh/releases/latest> | 2.8.9 | 28 November 2026 | Verified |
| Litmus | <https://github.com/litmuschaos/litmus/releases/latest> | 3.33.0 | 15 October 2026 | Verified |
| Docker resource limits | <https://docs.docker.com/engine/containers/resource_constraints/> | — | living documentation | Verified |
| Principles of chaos | <https://principlesofchaos.org/> | — | last updated March 2019 | Verified |

### 8.1 Version facts used in this document

- k6 `v2.4.0` deprecates the InfluxDB and Prometheus remote-write outputs and recommends OpenTelemetry.
- Toxiproxy `v2.13.0` adds optional bearer token authentication (`TOXIPROXY_AUTH_TOKEN`).
- RabbitMQ `4.4.x` requires Erlang 27 at minimum.
- Chaos Mesh `v2.8.9` pulls its images from `cr.chaos-mesh.dev` by default, with a possible revert to `ghcr.io`.
- kind `v0.33.0` uses Kubernetes 1.37 by default.
- LocalStack, Redpanda and MinIO have a GitHub repository archived at the stated dates.

---

## 9. What could not be verified

| Item | Observed problem | Decision |
|---|---|---|
| Garage as an object storage alternative | The page <https://github.com/garage-labs/garage/releases/latest> returns a 404 error as of 1 December 2026. | **Unverified.** Do not use it as a reference in this document. |
| Exact Docker image tags | The software versions are verified, but the tags on Docker Hub or GHCR were not, except `apache/kafka:4.4.0` given by the Kafka page. | **Unverified.** Pin after verification on the registry. |
| Citus 14.3.0 compatibility with PostgreSQL 19 | The release note mentions fixes on PostgreSQL 16 to 18; PostgreSQL 19 was released afterwards. | **Unverified.** Test before combining. |
| pg_partman 5.5.1 compatibility with PostgreSQL 19 | The version page does not give the full compatibility matrix. | **Unverified.** Test before deploying. |
| PostGIS, H3 and search engines | These building blocks are not part of this document's lab toolbox. | See `SOURCES.md`; not re-verified here. |
| Real performance of the tools on this lab machine | No measurement was made: the document forbids launching a load. | **Assumption.** Measure before concluding. |

When information is marked **unverified**, it cannot serve as primary evidence. It can serve as a lead, provided you re-verify it before teaching or publishing it.

---

## 10. How to re-verify a version

Verification must be redone before publishing a course, an article or an open source repository. Versions move fast.

### 10.1 GitHub

- Latest version: `https://github.com/OWNER/REPO/releases/latest`.
- Metadata and date: `https://api.github.com/repos/OWNER/REPO`.
- Latest commit: `https://api.github.com/repos/OWNER/REPO/commits?per_page=1`.
- Read `tag_name`, `published_at`, `stargazers_count`, `pushed_at`, `archived`.

If `archived` is `true`, the repository is read-only: you must say so and look for a maintained alternative.

### 10.2 Projects that do not publish on GitHub

- Kafka: <https://kafka.apache.org/community/downloads/>.
- PostgreSQL: <https://www.postgresql.org/support/versioning/>.
- Docker: official documentation page and image registry.

### 10.3 Freshness rule

1. A major version older than six months must be re-verified before being cited.
2. An archived repository is not a production reference, even if it remains popular.
3. An image tag is not a version until it has been read on the registry.
4. An unmeasured RAM or CPU figure remains an assumption.
5. An unverified source never becomes primary evidence.

---

## 11. A final word

The lab is not meant to impress with twenty containers. It is meant to answer a simple question: **what breaks, at what figure, and what is the smallest building block that pushes the limit back?**

A successful session is not measured by the number of tools launched. It is measured by the quality of one sentence: "before, p95 was X at Y requests per second; I added Z; after, p95 is X' at Y' requests per second, with such limits and such cost". The rest is decoration.

The safety of the shared lab machine is not an administrative constraint. It is the first quality of a senior engineer: knowing how to measure without breaking what keeps the company alive.
