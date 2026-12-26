extends Control

@onready var backend: TidefallBackendClient = get_node("../../BackendClient")

var _username: LineEdit
var _password: LineEdit
var _status: Label
var _login_button: Button
var _register_button: Button

func _ready() -> void:
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	_build_ui()
	backend.response_received.connect(_on_backend_response)

func _build_ui() -> void:
	var panel := PanelContainer.new()
	panel.mouse_filter = Control.MOUSE_FILTER_STOP
	panel.position = Vector2(12, 12)
	panel.size = Vector2(minf(get_viewport_rect().size.x - 24.0, 360.0), 218.0)
	add_child(panel)

	var column := VBoxContainer.new()
	column.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	column.add_theme_constant_override("separation", 7)
	panel.add_child(column)

	var title := Label.new()
	title.text = "TIDEFALL | حساب آزمایشی"
	title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	column.add_child(title)

	_username = LineEdit.new()
	_username.placeholder_text = "نام کاربری (۳ تا ۲۰ حرف انگلیسی)"
	_username.max_length = 20
	_username.autocorrection_enabled = false
	column.add_child(_username)

	_password = LineEdit.new()
	_password.placeholder_text = "رمز عبور (حداقل ۱۰ کاراکتر)"
	_password.secret = true
	_password.max_length = 128
	column.add_child(_password)

	var actions := HBoxContainer.new()
	column.add_child(actions)

	_login_button = Button.new()
	_login_button.text = "ورود"
	_login_button.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_login_button.pressed.connect(_on_login_pressed)
	actions.add_child(_login_button)

	_register_button = Button.new()
	_register_button.text = "ثبت‌نام"
	_register_button.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_register_button.pressed.connect(_on_register_pressed)
	actions.add_child(_register_button)

	_status = Label.new()
	_status.text = "سرور محلی: 127.0.0.1:8787"
	_status.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	column.add_child(_status)

func _on_login_pressed() -> void:
	_submit("login")

func _on_register_pressed() -> void:
	_submit("register")

func _submit(action: String) -> void:
	var username := _username.text.strip_edges().to_lower()
	var password := _password.text
	if username.length() < 3 or password.length() < 10:
		_status.text = "نام کاربری یا رمز عبور کوتاه است."
		return
	_set_busy(true)
	_status.text = "در حال اتصال به سرور..."
	if action == "login":
		backend.login_player(username, password)
	else:
		backend.register_player(username, password)

func _on_backend_response(action: String, ok: bool, payload: Dictionary, response_code: int) -> void:
	if action == "login" or action == "register":
		_set_busy(false)
		if not ok:
			var code := str(payload.get("error", "connection_failed"))
			if code == "username_taken":
				_status.text = "این نام کاربری قبلاً ثبت شده است."
			elif code == "invalid_credentials":
				_status.text = "نام کاربری یا رمز عبور اشتباه است."
			elif code == "invalid_username" or code == "invalid_password":
				_status.text = "اطلاعات ورود معتبر نیست."
			else:
				_status.text = "اتصال ناموفق (%d): %s" % [response_code, code]
			return
		_status.text = "ورود موفق؛ دریافت اطلاعات بازیکن..."
		backend.fetch_player()
		return

	if action == "player":
		if ok:
			var player: Dictionary = payload.get("player", {})
			_status.text = "بازیکن: %s | دریافت وضعیت..." % str(player.get("username", ""))
			backend.fetch_state()
		else:
			_status.text = "دریافت پروفایل ناموفق بود."
		return

	if action == "state":
		if ok:
			var state: Dictionary = payload.get("state", {})
			var needs: Dictionary = state.get("needs", {})
			_status.text = "متصل شدی | منطقه: %s | سلامتی: %s" % [
				str(state.get("regionId", "نامشخص")),
				str(needs.get("health", "?"))
			]
			_password.clear()
		else:
			_status.text = "ورود انجام شد، اما وضعیت بازیکن دریافت نشد."
		return

	if action == "logout":
		_status.text = "از حساب خارج شدی."

func _set_busy(busy: bool) -> void:
	_login_button.disabled = busy
	_register_button.disabled = busy
