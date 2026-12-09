.PHONY: apply-k3d apply-gke

# The /pingpong route lives in the Ingress shared with log-output.
# Kustomize cannot load it from outside the overlay, so it is applied here.
SHARED_INGRESS := ../log-output/manifests/ingress.yaml

# Usage: make apply-k3d
apply-k3d:
	kubectl apply -k manifests/overlays/k3d
	kubectl apply -f $(SHARED_INGRESS)

# Usage: make apply-gke
apply-gke:
	kubectl apply -k manifests/overlays/gke
