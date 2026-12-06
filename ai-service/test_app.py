from fastapi.testclient import TestClient
from app import app
client=TestClient(app)
def test_health():
    response=client.get('/health')
    assert response.status_code==200
    assert response.json()['status']=='ok'
def test_hybrid_ranker():
    response=client.post('/recommendations/hybrid',json={
      "user_interests":["nature"],
      "candidates":[
        {"id":1,"category":"nature","semantic_score":0.5,"popularity_score":0.2,"freshness_score":0.5},
        {"id":2,"category":"fashion","semantic_score":0.5,"popularity_score":0.2,"freshness_score":0.5}
      ]
    })
    assert response.status_code==200
    assert response.json()[0]['id']==1
