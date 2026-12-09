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

Command to see the external IP of the load balancer.
- `kubectl get svc ping-pong-svc -n exercises --watch`
