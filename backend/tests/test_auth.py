def test_register_login_and_me(client):
    register_payload = {
        "username": "jane",
        "email": "jane@example.com",
        "password": "secret-password",
    }
    register_response = client.post("/api/auth/register", json=register_payload)
    assert register_response.status_code == 200
    token = register_response.json()["access_token"]
    assert token

    login_payload = {"email": "jane@example.com", "password": "secret-password"}
    login_response = client.post("/api/auth/login", json=login_payload)
    assert login_response.status_code == 200
    login_token = login_response.json()["access_token"]
    assert login_token

    me_response = client.get(
        "/api/users/me", headers={"Authorization": f"Bearer {login_token}"}
    )
    assert me_response.status_code == 200
    data = me_response.json()
    assert data["username"] == "jane"
    assert data["email"] == "jane@example.com"


def test_login_rejects_invalid_password(client):
    client.post(
        "/api/auth/register",
        json={
            "username": "sam",
            "email": "sam@example.com",
            "password": "good-password",
        },
    )

    bad_login = client.post(
        "/api/auth/login",
        json={"email": "sam@example.com", "password": "bad-password"},
    )
    assert bad_login.status_code == 401
