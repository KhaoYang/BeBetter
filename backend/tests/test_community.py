import io


def _register_and_login(client, username: str, email: str):
    client.post(
        "/api/auth/register",
        json={"username": username, "email": email, "password": "password"},
    )
    response = client.post(
        "/api/auth/login",
        json={"email": email, "password": "password"},
    )
    token = response.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_create_and_join_community(client):
    owner_headers = _register_and_login(client, "owner", "owner@example.com")
    create_response = client.post(
        "/api/communities/",
        json={"name": "Group", "description": "Test group"},
        headers=owner_headers,
    )
    assert create_response.status_code == 200
    community_id = create_response.json()["id"]

    member_headers = _register_and_login(client, "member", "member@example.com")
    join_response = client.post(
        f"/api/communities/{community_id}/join",
        headers=member_headers,
    )
    assert join_response.status_code == 200


def test_submission_upload_and_vote(client):
    owner_headers = _register_and_login(client, "owner2", "owner2@example.com")
    community_response = client.post(
        "/api/communities/",
        json={"name": "Group2", "description": "Test group"},
        headers=owner_headers,
    )
    community_id = community_response.json()["id"]

    member_headers = _register_and_login(client, "member2", "member2@example.com")
    client.post(
        f"/api/communities/{community_id}/join",
        headers=member_headers,
    )

    file_data = io.BytesIO(b"hello")
    upload_response = client.post(
        f"/api/submissions/?community_id={community_id}",
        files={"file": ("proof.txt", file_data, "text/plain")},
        headers=member_headers,
    )
    assert upload_response.status_code == 200
    submission_id = upload_response.json()["id"]

    vote_response = client.post(
        f"/api/submissions/{submission_id}/votes",
        json={"vote": "approve"},
        headers=owner_headers,
    )
    assert vote_response.status_code == 200
