# Ping Pong App

## 2.7

Introduce Postgres database

Show the status of the Postgres StatefulSet, the pods, the volume claim and the services.
- `kubectl get statefulset,pod,pvc,svc -n exercises`

Send a request through the Ingress and adds one to the pong count.
- `curl http://log-output.localhost:8081/pingpong` 

Shows the pong count that is stored in the Postgres database.
- `kubectl exec -n exercises postgres-0 -- psql -U pingpong -d pingpong -c 'SELECT * FROM pongs'`

Connect local port 2345 to the ping-pong service.
- `kubectl port-forward -n exercises svc/ping-pong-svc 2345:2345` 

Show the current pong count through the port-forward.
- `curl http://localhost:2345/pings`

## 3.1

Build the docker image for both platforms.

- `docker buildx build --platform linux/amd64,linux/arm64 -t henronen/ping-pong:1.4 --push .`

View the external IP of the load balancer service.
- `kubectl get svc ping-pong-svc -n exercises --watch`

## 4.4

An AnalysisTemplate measures the CPU usage of the `exercises` namespace for 5 minutes, and the update is reverted if the usage is 0.05 cores or more.

Install Argo Rollouts to the cluster.
- `kubectl create namespace argo-rollouts`
- `kubectl apply --server-side -n argo-rollouts -f https://github.com/argoproj/argo-rollouts/releases/download/v1.11.0/install.yaml`

Apply the manifests.
- `make apply-k3d`

If the cluster still has the old ping-pong Deployment, delete it when the Rollout is available.
- `kubectl delete deployment ping-pong -n exercises`

Show the status of the Rollout and the analysis runs.
- `kubectl get rollout,analysisrun -n exercises`

Query that the analysis uses:

```promql
sum(rate(container_cpu_usage_seconds_total{namespace="exercises", container!=""}[5m]))
```

