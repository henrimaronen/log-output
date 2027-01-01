# The Project

## Commands 1.5

- `docker build -t henronen/the-project:1.6 .`
- `docker push henronen/the-project:1.6`
- `kubectl apply -f the-project/manifests/deployment.yaml`
- `kubectl rollout status deploy/the-project`
- `kubectl logs -l app=the-project`
- `kubectl port-forward deploy/the-project 3000:9000`

## Exercise 1.6

- `k3d cluster create --port 9000:30080@agent:0 -p 8081:80@loadbalancer --agents 2`

```
localhost:9000
↓
k3d load balancer (k3d-k3s-default-serverlb, 192.168.148.5)
↓
node:30080 (NodePort, the-project-svc, port 1234)
↓
Pod container:9000 (the-project)
```

## Exercices 1.7

```bash
kubectl delete -f log-output/manifests/
```

```bash
kubectl apply -f the-project/manifests/
```

```bash
kubectl describe ingress the-project-ingress
```

```bash
curl -s localhost:8081 | jq .
```

## Exercise 1.12

`docker compose up -d`

```bash
curl -s localhost:8080 | jq .
```

```bash
curl -s localhost:8080/picture | jq .
```

```bash
docker exec k3d-k3s-default-agent-0 ls /tmp/kube/the-project
```

## Exercise 2.2

Local (`npm run dev` in both services, todo-app on 9000, todo-backend on 3000)

```bash
curl -i -X POST localhost:3000/todos -d "title=Learn Kubernetes"
```

```bash
curl -s localhost:3000/todos | jq .
```

Build and push

```bash
docker build -t henronen/todo-backend:1.1 the-project/services/todo-backend
docker push henronen/todo-backend:1.1
docker build -t henronen/the-project:1.8 the-project/services/todo-app
docker push henronen/the-project:1.8
```

Deploy

```bash
kubectl delete ingress log-output-ingress
kubectl apply -f the-project/manifests/ \
  -f the-project/services/todo-app/manifests/ \
  -f the-project/services/todo-backend/manifests/
kubectl rollout status deploy/the-project
kubectl rollout status deploy/todo-backend
```

Verify

```bash
kubectl get pods,svc,ingress
curl -i -X POST localhost:8081/todos -d "title=From ingress"
curl -s localhost:8081/todos | jq .
```

## Exercise 2.4

Create new namespace

- `kubectl create ns project`

Delete resources from default namespace

- `kubectl delete deployment the-project todo-backend -n default`
- `kubectl delete service the-project-svc todo-backend-svc -n default`
- `kubectl delete ingress the-project-ingress -n default`

Verify that default namespace is empty

- `kubectl get pvc -n default`

## Exercise 2.8

Builds the todo-backend image.

- `docker build -t henronen/todo-backend:1.3 the-project/services/todo-backend`

Applies the Postgres StatefulSet, the ConfigMap, the Secret and the app manifests.

- `kubectl apply -f manifests/ -f services/todo-app/manifests/ -f services/todo-backend/manifests/`

Waits until the new todo-backend pod is ready.

- `kubectl rollout status deploy/todo-backend -n project`

Shows the status of the Postgres StatefulSet, the pods and the volume claims.

- `kubectl get statefulset,pod,pvc -n project`

Shows the logs.

- `kubectl logs -n project deploy/todo-backend -c todo-backend`

Shows the todos that are stored in the Postgres database.

- `kubectl exec -n project postgres-0 -- psql -U todo -d todo -c 'SELECT * FROM todos;'`

Reads the todos through the Ingress and formats the JSON.

- `curl -s http://localhost:8081/todos | jq .`

## Exercise 2.9

Introduce CronJob

Shows cron jobs, jobs, and pods of the-project

- `kubectl get cronjob,jobs,pods -n project`

View todos by using curl combined with watch.

- `watch -n 10 'curl -s http://localhost:8081/todos | jq'`

## Exercise 2.10

Shows which cluster kubectl sends commands to.

- `kubectl config current-context`

Opens Grafana on localhost:3001, where you can read the todo-backend request logs from Loki.

- `kubectl -n monitoring port-forward svc/grafana 3001:80`

## Exercise 3.5

Build and push both images for both platforms. GKE nodes use amd64.

- `docker buildx build --platform linux/amd64,linux/arm64 -t henronen/the-project:1.11 --push services/todo-app`
- `docker buildx build --platform linux/amd64,linux/arm64 -t henronen/todo-backend:1.6 --push services/todo-backend`

Select the GKE cluster and create the namespace.

- `gcloud container clusters get-credentials dwk-cluster --zone europe-north1-b`
- `kubectl create ns project`

Deploy to GKE.

- `make apply-gke`
- `kubectl rollout status deploy/the-project -n project`
- `kubectl rollout status deploy/todo-backend -n project`

Show the external IP address of the Gateway.

- `kubectl get gateway my-gateway -n project --watch`

Test the app.

- `curl http://<ADDRESS>/health`
- `curl -s http://<ADDRESS>/todos | jq .`
- `curl -i -X POST http://<ADDRESS>/todos -d "title=From GKE"`

## 3.7

- `main` deploys to `project`. Other branches deploy to `project-<branch>`.

## 3.9

|                             | DBaaS (Cloud SQL)                                               | PVC on GKE                                |
| --------------------------- | --------------------------------------------------------------- | ----------------------------------------- |
| **Pro - Setup**             | No StatefulSet or PVC to manage.                                | Already running on this setup.            |
| **Pro - Cost**              | No setup fee. Can be stopped when not in use.                   | 0.11 $ / month                            |
| **Pro - Maintenance**       | Google manages updates.                                         | Full control of the version and settings. |
| **Pro - Backup & Recovery** | Daily backups and logs are built in. Recovery is more granular. | `pg_dump` can restore a single table.     |
| **Con - Cost**              | 10$ / month                                                     | Uses node capacity and our work time.     |
| **Con - Setup**             | Needs an instance, network access and credentials.              | Backup job does not exist yet.            |
| **Con - Maintenance**       | Updates cause a short downtime.                                 | We do all updates and upgrades.           |
| **Con - Backup & Recovery** | Point-in-time recovery always creates a new instance.           | Data written after the last dump is lost. |



Considering the current state of the project, the most suitable option out of these two is GKE managed PVC. Mainly because of the cost, usecase of the application, and setup work is already done.

## 3.11

See the current CPU and memory.

- `kubectl top pods -n project --containers`

## 3.12

Logs Explorer shows the todo-backend log entry for a new todo.

![Logs Explorer entry for POST /todos from todo-backend with status 302](../assets/ex-3.12-todo-created.jpg)

## Exercise 4.3

Opens Prometheus on localhost:9090.

- `kubectl port-forward -n monitoring svc/prom-prometheus-server 9090:80`

Shows the number of pods created by StatefulSets.

```promql
count(kube_pod_info{namespace="prometheus", created_by_kind="StatefulSet"})
```

At this stage the query above is not going to return any results. This is because the exercice instruction is to filter results by using prometheus as namespace filter.

## Exercise 4.6


Install NATS.

- `helm repo add nats https://nats-io.github.io/k8s/helm/charts/`
- `helm install my-nats nats/nats -n nats --create-namespace`

Create the Slack webhook Secret from a `.env` file. Each `KEY=value` line becomes one key.

- `kubectl create secret generic broadcaster-secret -n project --from-env-file=the-project/services/broadcaster/.env`

Listen for messages, then send a test message from a second terminal. The broadcaster also sends the test message to Slack.

- `kubectl exec -it -n nats deploy/my-nats-box -- nats sub "todos.*"`
- `kubectl exec -n nats deploy/my-nats-box -- nats pub todos.created "hello"`

Show which replica handled each message. `--prefix` adds the pod name to each line.

- `kubectl logs -n project -l app=broadcaster --prefix`
