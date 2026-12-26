extends CharacterBody3D

@export var move_speed: float = 4.5
@export var acceleration: float = 18.0
@export var look_sensitivity: float = 0.004
@export var min_camera_pitch: float = -0.75
@export var max_camera_pitch: float = 0.35

@onready var camera_pivot: Node3D = $CameraPivot
@onready var spring_arm: SpringArm3D = $CameraPivot/SpringArm3D
@onready var touch_controls = get_node("../HUD/TouchControls")

var gravity: float = ProjectSettings.get_setting("physics/3d/default_gravity")


func _ready() -> void:
	touch_controls.camera_dragged.connect(_on_camera_dragged)


func _physics_process(delta: float) -> void:
	var input_vector: Vector2 = touch_controls.get_move_vector()
	var keyboard_vector := Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down")
	if keyboard_vector.length_squared() > input_vector.length_squared():
		input_vector = keyboard_vector

	var yaw_basis := Basis(Vector3.UP, camera_pivot.global_rotation.y)
	var move_direction := yaw_basis * Vector3(input_vector.x, 0.0, input_vector.y)
	if move_direction.length_squared() > 1.0:
		move_direction = move_direction.normalized()

	var target_x := move_direction.x * move_speed
	var target_z := move_direction.z * move_speed
	velocity.x = move_toward(velocity.x, target_x, acceleration * delta)
	velocity.z = move_toward(velocity.z, target_z, acceleration * delta)

	if not is_on_floor():
		velocity.y -= gravity * delta
	else:
		velocity.y = 0.0

	move_and_slide()


func _on_camera_dragged(drag_delta: Vector2) -> void:
	camera_pivot.rotate_y(-drag_delta.x * look_sensitivity)
	spring_arm.rotation.x = clampf(
		spring_arm.rotation.x - drag_delta.y * look_sensitivity,
		min_camera_pitch,
		max_camera_pitch
	)
