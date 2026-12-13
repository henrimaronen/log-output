.PHONY: apply-k3d apply-gke


apply-k3d:
	kubectl --context k3d-k3s-default apply -k manifests/overlays/k3d

apply-gke:
	kubectl --context gke_flowing-sign-517218-v2_europe-north1-b_dwk-cluster apply -k manifests/overlays/gke
