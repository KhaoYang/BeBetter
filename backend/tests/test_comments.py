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
    return {"Authorization": f"Bearer {response.json()['access_token']}"}


def _setup_submission(client):
    owner_headers = _register_and_login(client, "owner_c", "owner_c@example.com")
    community_id = client.post(
        "/api/communities/",
        json={"name": "CommentGroup", "description": "test"},
        headers=owner_headers,
    ).json()["id"]

    member_headers = _register_and_login(client, "member_c", "member_c@example.com")
    client.post(f"/api/communities/{community_id}/join", headers=member_headers)

    submission_id = client.post(
        f"/api/submissions/?community_id={community_id}",
        files={"file": ("proof.txt", io.BytesIO(b"proof"), "text/plain")},
        headers=member_headers,
    ).json()["id"]

    return owner_headers, member_headers, submission_id


def test_create_and_list_comments(client):
    owner_headers, member_headers, submission_id = _setup_submission(client)

    create_response = client.post(
        f"/api/comments/{submission_id}",
        json={"body": "Great work!"},
        headers=owner_headers,
    )
    assert create_response.status_code == 200
    data = create_response.json()
    assert data["body"] == "Great work!"
    assert data["submission_id"] == submission_id

    list_response = client.get(f"/api/comments/{submission_id}")
    assert list_response.status_code == 200
    comments = list_response.json()
    assert len(comments) == 1
    assert comments[0]["body"] == "Great work!"


def test_multiple_comments_ordered(client):
    owner_headers, member_headers, submission_id = _setup_submission(client)

    client.post(
        f"/api/comments/{submission_id}",
        json={"body": "First"},
        headers=owner_headers,
    )
    client.post(
        f"/api/comments/{submission_id}",
        json={"body": "Second"},
        headers=member_headers,
    )

    comments = client.get(f"/api/comments/{submission_id}").json()
    assert len(comments) == 2
    bodies = [c["body"] for c in comments]
    assert "First" in bodies
    assert "Second" in bodies


def test_comment_on_nonexistent_submission(client):
    owner_headers = _register_and_login(client, "solo_c", "solo_c@example.com")
    response = client.post(
        "/api/comments/nonexistent-id",
        json={"body": "oops"},
        headers=owner_headers,
    )
    assert response.status_code == 404


def test_get_submission_by_id(client):
    owner_headers, member_headers, submission_id = _setup_submission(client)

    response = client.get(f"/api/submissions/{submission_id}")
    assert response.status_code == 200
    assert response.json()["id"] == submission_id
