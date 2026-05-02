import io


def _register_and_login(client, username: str, email: str):
    client.post(
        "/api/auth/register",
        json={"username": username, "email": email, "password": "password"},
    )
    resp = client.post(
        "/api/auth/login",
        json={"email": email, "password": "password"},
    )
    return {"Authorization": f"Bearer {resp.json()['access_token']}"}


def _setup(client, suffix: str):
    owner = _register_and_login(client, f"owner_{suffix}", f"owner_{suffix}@example.com")
    community_id = client.post(
        "/api/communities/",
        json={"name": f"Group_{suffix}", "description": "test"},
        headers=owner,
    ).json()["id"]

    voter = _register_and_login(client, f"voter_{suffix}", f"voter_{suffix}@example.com")
    client.post(f"/api/communities/{community_id}/join", headers=voter)

    submission_id = client.post(
        f"/api/submissions/?community_id={community_id}",
        files={"file": ("proof.txt", io.BytesIO(b"data"), "text/plain")},
        headers=owner,
    ).json()["id"]

    return owner, voter, community_id, submission_id


def test_cannot_vote_own_submission(client):
    owner, voter, community_id, submission_id = _setup(client, "own")
    resp = client.post(
        f"/api/submissions/{submission_id}/votes",
        json={"vote": "approve"},
        headers=owner,
    )
    assert resp.status_code == 400


def test_cannot_vote_twice(client):
    owner, voter, community_id, submission_id = _setup(client, "twice")
    client.post(
        f"/api/submissions/{submission_id}/votes",
        json={"vote": "approve"},
        headers=voter,
    )
    resp = client.post(
        f"/api/submissions/{submission_id}/votes",
        json={"vote": "approve"},
        headers=voter,
    )
    assert resp.status_code == 409


def test_two_approvals_validate_submission(client):
    owner, voter, community_id, submission_id = _setup(client, "validate")

    voter2 = _register_and_login(client, "voter2_validate", "voter2_validate@example.com")
    client.post(f"/api/communities/{community_id}/join", headers=voter2)

    client.post(
        f"/api/submissions/{submission_id}/votes",
        json={"vote": "approve"},
        headers=voter,
    )
    client.post(
        f"/api/submissions/{submission_id}/votes",
        json={"vote": "approve"},
        headers=voter2,
    )

    sub = client.get(f"/api/submissions/{submission_id}").json()
    assert sub["status"] == "validated"
    assert sub["approvals_count"] == 2


def test_invalid_vote_value(client):
    owner, voter, community_id, submission_id = _setup(client, "invalid")
    resp = client.post(
        f"/api/submissions/{submission_id}/votes",
        json={"vote": "maybe"},
        headers=voter,
    )
    assert resp.status_code == 400


def test_nonmember_cannot_vote(client):
    owner, voter, community_id, submission_id = _setup(client, "nonmember")
    outsider = _register_and_login(client, "outsider_nonmember", "outsider_nonmember@example.com")
    resp = client.post(
        f"/api/submissions/{submission_id}/votes",
        json={"vote": "approve"},
        headers=outsider,
    )
    assert resp.status_code == 403


def test_list_votes_on_submission(client):
    owner, voter, community_id, submission_id = _setup(client, "listvotes")
    client.post(
        f"/api/submissions/{submission_id}/votes",
        json={"vote": "approve"},
        headers=voter,
    )
    resp = client.get(f"/api/submissions/{submission_id}/votes")
    assert resp.status_code == 200
    votes = resp.json()
    assert len(votes) == 1
    assert votes[0]["vote"] == "approve"


def test_list_community_members(client):
    owner = _register_and_login(client, "owner_mem", "owner_mem@example.com")
    community_id = client.post(
        "/api/communities/",
        json={"name": "MemberGroup", "description": "membership test"},
        headers=owner,
    ).json()["id"]

    members = client.get(f"/api/communities/{community_id}/members").json()
    assert len(members) == 1
    assert members[0]["username"] == "owner_mem"


def test_leave_community(client):
    owner = _register_and_login(client, "owner_leave", "owner_leave@example.com")
    community_id = client.post(
        "/api/communities/",
        json={"name": "LeaveGroup", "description": "leave test"},
        headers=owner,
    ).json()["id"]

    joiner = _register_and_login(client, "joiner_leave", "joiner_leave@example.com")
    client.post(f"/api/communities/{community_id}/join", headers=joiner)

    members_before = client.get(f"/api/communities/{community_id}/members").json()
    assert len(members_before) == 2

    leave_resp = client.post(f"/api/communities/{community_id}/leave", headers=joiner)
    assert leave_resp.status_code == 200

    members_after = client.get(f"/api/communities/{community_id}/members").json()
    assert len(members_after) == 1


def test_list_all_communities(client):
    owner = _register_and_login(client, "owner_list", "owner_list@example.com")
    client.post(
        "/api/communities/",
        json={"name": "CommunityA", "description": "first"},
        headers=owner,
    )
    client.post(
        "/api/communities/",
        json={"name": "CommunityB", "description": "second"},
        headers=owner,
    )

    resp = client.get("/api/communities/")
    assert resp.status_code == 200
    names = [c["name"] for c in resp.json()]
    assert "CommunityA" in names
    assert "CommunityB" in names


def test_nonmember_cannot_upload(client):
    owner = _register_and_login(client, "owner_nup", "owner_nup@example.com")
    community_id = client.post(
        "/api/communities/",
        json={"name": "UploadGroup", "description": "upload test"},
        headers=owner,
    ).json()["id"]

    outsider = _register_and_login(client, "outsider_nup", "outsider_nup@example.com")
    resp = client.post(
        f"/api/submissions/?community_id={community_id}",
        files={"file": ("proof.txt", io.BytesIO(b"data"), "text/plain")},
        headers=outsider,
    )
    assert resp.status_code == 403
