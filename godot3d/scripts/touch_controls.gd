extends Control

signal camera_dragged(drag_delta: Vector2)

@export var joystick_radius: float = 68.0
@export var dead_zone: float = 0.12

var joystick_touch_index: int = -1
var camera_touch_index: int = -1
var joystick_origin: Vector2 = Vector2.ZERO
var move_vector: Vector2 = Vector2.ZERO
var mouse_look_active: bool = false


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_IGNORE


func get_move_vector() -> Vector2:
	return move_vector


func _unhandled_input(event: InputEvent) -> void:
	var view_width := get_viewport_rect().size.x

	if event is InputEventScreenTouch:
		if event.pressed:
			if event.position.x < view_width * 0.5 and joystick_touch_index == -1:
				joystick_touch_index = event.index
				joystick_origin = event.position
				move_vector = Vector2.ZERO
				queue_redraw()
				get_viewport().set_input_as_handled()
			elif event.position.x >= view_width * 0.5 and camera_touch_index == -1:
				camera_touch_index = event.index
				get_viewport().set_input_as_handled()
		else:
			if event.index == joystick_touch_index:
				joystick_touch_index = -1
				move_vector = Vector2.ZERO
				queue_redraw()
				get_viewport().set_input_as_handled()
			elif event.index == camera_touch_index:
				camera_touch_index = -1
				get_viewport().set_input_as_handled()

	elif event is InputEventScreenDrag:
		if event.index == joystick_touch_index:
			var offset: Vector2 = event.position - joystick_origin
			var strength: float = minf(offset.length() / joystick_radius, 1.0)
			move_vector = Vector2.ZERO if strength < dead_zone else offset.normalized() * strength
			queue_redraw()
			get_viewport().set_input_as_handled()
		elif event.index == camera_touch_index:
			camera_dragged.emit(event.relative)
			get_viewport().set_input_as_handled()

	elif event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_RIGHT:
		mouse_look_active = event.pressed

	elif event is InputEventMouseMotion and mouse_look_active:
		camera_dragged.emit(event.relative)


func _draw() -> void:
	if joystick_touch_index == -1:
		return

	draw_circle(joystick_origin, joystick_radius, Color(0.05, 0.08, 0.10, 0.28))
	draw_arc(joystick_origin, joystick_radius, 0.0, TAU, 48, Color(0.9, 0.94, 0.96, 0.55), 2.0)
	var handle_position := joystick_origin + move_vector * joystick_radius
	draw_circle(handle_position, 24.0, Color(0.92, 0.95, 0.97, 0.68))
