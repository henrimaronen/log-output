# Log output

## General commands

- `docker build -t henronen/log-output:<version number>`
- `docker build -t henronen/log-output:<version number>`


## 1.1

Create a cluster
`k3d cluster create -a 2`

Build and push the image
`docker build -t <name>/log-output:1.0 .`
`docker push <name>/log-output:1.0`

Deploy
`kubectl apply -f manifests/deployment.yaml`

Check the deployment and pod
`kubectl get deployments`
`kubectl get pods`

Debug if the pod doesn't start
`kubectl describe pod -l app=log-output`

Inspect logs
`kubectl logs -f deployment/log-output`

Clean up
`kubectl delete -f manifests/deployment.yaml`

## 1.7

Build and push the image
`docker build -t henronen/log-output:1.7 .`
`docker push henronen/log-output:1.7`

Deploy the deployment, service and ingress
`kubectl apply -f manifests/`

Call the endpoint

```
curl -s localhost:8081/status | jq .
{
  "timestamp": "2026-11-07T12:20:49.565Z",
  "randomString": "7a766f251dd63d4a9c8e6a71"
}
```

Inspect logs of pod
`kubectl logs {pod-name}`



```
localhost:8081
↓
k3d load balancer (port 80)
↓
Traefik Ingress (log-output-ingress, path /)
↓
ClusterIP Service (log-output-svc, port 2345)
↓
Pod container:8888 (log-output)
```
## 1.10

- `docker build -t henronen/log-output:2.1 log-output`
- `docker push henronen/log-output:2.1`
- `kubectl logs deploy/log-output -c log-writer -f`
- `kubectl logs deploy/log-output -c log-reader -f`
- `curl localhost:8081/`


## 1.11

- `kubectl apply -f volumes/`
- `kubectl get pv shared-pv `
- `kubectl apply -f volumes/persistentvolumeclaim.yaml`
- `kubectl get pvc shared-claim`
- `docker build -t henronen/ping-pong:1.1 .`
- `docker push henronen/ping-pong:1.1`

## 2.3

Create a new namespace

- `kubectl create ns exercises`

## 3.2

| Path | Service |
|---|---|
| `/pingpong` | `ping-pong-svc` |
| `/` | `log-output-svc` |


Build and push both images for both platforms

- `docker buildx build --platform linux/amd64,linux/arm64 -t henronen/ping-pong:1.5 --push ping-pong`
- `docker buildx build --platform linux/amd64,linux/arm64 -t henronen/log-output:2.8 --push log-output`

Deploy ping-pong application to GKE

- `make -C ping-pong apply-gke`
- `kubectl rollout status deploy/ping-pong -n exercises`

Deploy log-output and the Ingress

- `make -C log-output apply-gke`
- `kubectl rollout status deploy/log-output -n exercises`

Show the ingress and IP address

- `kubectl get ing -n exercises --watch`
- `kubectl describe ing log-output-ingress -n exercises`

Test both apps

- `curl http://<ADDRESS>/`
- `curl http://<ADDRESS>/pingpong`

## 4.7

Create new namespace for ARGO CD. Install Argo CD. `--server-side` is necessary because the ApplicationSet CRD is too large for a normal apply.

- `kubectl create namespace argocd`
- `kubectl apply -n argocd --server-side -f https://raw.githubusercontent.com/argoproj/argo-cd/v3.6.7/manifests/install.yaml`

Get the default password for the admin user. Makes temporary tunnel from my Mac to one Argo CD pod.

- `kubectl get secret argocd-initial-admin-secret -n argocd -o jsonpath='{.data.password}' | base64 -d`
- `kubectl port-forward svc/argocd-server -n argocd 8443:443`

Add the Docker Hub credentials to GitHub. The workflow uses them to push the image.

- `gh secret set DOCKERHUB_USERNAME`
- `gh secret set DOCKERHUB_TOKEN`

Create the Argo CD Application. After this, Argo CD deploys each change on `main` automatically.

- `kubectl apply -f log-output/argocd/application.yaml`

Check that the application is `Synced` and `Healthy`.

- `kubectl get application log-output -n argocd`
