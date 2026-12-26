extends Node
class_name TidefallBackendClient

signal response_received(action: String, ok: bool, payload: Dictionary, response_code: int)

@export var base_url: String = "http://127.0.0.1:8787"

var session_token: String = ""
var _http: HTTPRequest
var _pending_action: String = ""

func _ready() -> void:
	_http = HTTPRequest.new()
	_http.timeout = 12.0
	add_child(_http)
	_http.request_completed.connect(_on_request_completed)

func register_player(username: String, password: String) -> void:
	_auth_request("register", username, password)

func login_player(username: String, password: String) -> void:
	_auth_request("login", username, password)

func _auth_request(action: String, username: String, password: String) -> void:
	session_token = ""
	_send(action, "/api/v1/auth/" + action, HTTPClient.METHOD_POST, {
		"username": username,
		"password": password
	}, false)

func fetch_player() -> void:
	if session_token.is_empty():
		response_received.emit("player", false, {"error": "not_authenticated"}, 401)
		return
	_send("player", "/api/v1/player/me", HTTPClient.METHOD_GET, {}, true)

func fetch_state() -> void:
	if session_token.is_empty():
		response_received.emit("state", false, {"error": "not_authenticated"}, 401)
		return
	_send("state", "/api/v1/player/state", HTTPClient.METHOD_GET, {}, true)

func logout_player() -> void:
	if session_token.is_empty():
		return
	_send("logout", "/api/v1/auth/logout", HTTPClient.METHOD_POST, {}, true)

func _send(action: String, path: String, method: int, data: Dictionary, authenticated: bool) -> void:
	if not _pending_action.is_empty():
		response_received.emit(action, false, {"error": "request_in_progress"}, 0)
		return

	var headers := PackedStringArray(["Content-Type: application/json"])
	if authenticated:
		headers.append("Authorization: Bearer " + session_token)

	var body := ""
	if method == HTTPClient.METHOD_POST:
		body = JSON.stringify(data)

	_pending_action = action
	var error := _http.request(base_url + path, headers, method, body)
	if error != OK:
		_pending_action = ""
		response_received.emit(action, false, {"error": "request_start_failed"}, 0)

func _on_request_completed(result: int, response_code: int, _headers: PackedStringArray, body: PackedByteArray) -> void:
	var action := _pending_action
	_pending_action = ""
	var parsed: Variant = JSON.parse_string(body.get_string_from_utf8())
	var payload: Dictionary = parsed if parsed is Dictionary else {}

	if result != HTTPRequest.RESULT_SUCCESS:
		response_received.emit(action, false, {"error": "network_error", "result": result}, response_code)
		return

	var ok := response_code >= 200 and response_code < 300
	if ok and (action == "login" or action == "register"):
		session_token = str(payload.get("token", ""))
	response_received.emit(action, ok, payload, response_code)

	if action == "logout" and ok:
		session_token = ""
