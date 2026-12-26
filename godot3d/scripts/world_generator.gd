extends Node3D
## Deterministic, lightweight island blockout for the first mobile 3D slice.

@export_range(32, 128, 1) var grid_resolution: int = 88
@export_range(20.0, 60.0, 1.0) var island_radius: float = 41.0
@export_range(40, 240, 1) var tree_count: int = 145
@export_range(8, 48, 1) var rock_count: int = 26
@export var world_seed: int = 260126

var terrain_noise := FastNoiseLite.new()
var detail_noise := FastNoiseLite.new()
var rng := RandomNumberGenerator.new()


func _ready() -> void:
	rng.seed = world_seed
	terrain_noise.seed = world_seed
	terrain_noise.frequency = 0.035
	terrain_noise.fractal_octaves = 4
	terrain_noise.fractal_gain = 0.48
	detail_noise.seed = world_seed + 91
	detail_noise.frequency = 0.11
	detail_noise.fractal_octaves = 2

	_create_island()
	_create_trees()
	_create_rocks()

	var player := get_node_or_null("Player") as CharacterBody3D
	if player:
		player.position.y = height_at(Vector2(player.position.x, player.position.z)) + 0.96


func height_at(point: Vector2) -> float:
	var radius := point.length()
	if radius > island_radius:
		return -1.0
	if radius < 8.5:
		return 0.52 + detail_noise.get_noise_2d(point.x, point.y) * 0.08

	var broad := terrain_noise.get_noise_2d(point.x, point.y)
	var detail := detail_noise.get_noise_2d(point.x, point.y)
	var hills := 1.15 + broad * 2.2 + detail * 0.55
	var coast := 1.0 - smoothstep(island_radius * 0.76, island_radius, radius)
	return maxf(0.08, hills * coast + 0.12)


func _create_island() -> void:
	var vertices_per_side := grid_resolution + 1
	var half_size := island_radius + 3.0
	var step := (half_size * 2.0) / float(grid_resolution)
	var surface := SurfaceTool.new()
	surface.begin(Mesh.PRIMITIVE_TRIANGLES)

	var points: Array[Vector3] = []
	var colors: Array[Color] = []
	for z in range(vertices_per_side):
		for x in range(vertices_per_side):
			var world_x := -half_size + float(x) * step
			var world_z := -half_size + float(z) * step
			var point := Vector2(world_x, world_z)
			var elevation := height_at(point)
			points.append(Vector3(world_x, elevation, world_z))
			colors.append(_terrain_color(point.length(), elevation))

	for z in range(grid_resolution):
		for x in range(grid_resolution):
			var a := z * vertices_per_side + x
			var b := a + 1
			var c := a + vertices_per_side
			var d := c + 1
			_add_vertex(surface, points, colors, a)
			_add_vertex(surface, points, colors, c)
			_add_vertex(surface, points, colors, b)
			_add_vertex(surface, points, colors, b)
			_add_vertex(surface, points, colors, c)
			_add_vertex(surface, points, colors, d)

	surface.generate_normals()
	var terrain_mesh := surface.commit()
	var terrain_material := StandardMaterial3D.new()
	terrain_material.vertex_color_use_as_albedo = true
	terrain_material.roughness = 1.0
	terrain_material.cull_mode = BaseMaterial3D.CULL_DISABLED

	var terrain_instance := MeshInstance3D.new()
	terrain_instance.name = "IslandTerrain"
	terrain_instance.mesh = terrain_mesh
	terrain_instance.material_override = terrain_material
	add_child(terrain_instance)
	terrain_instance.create_trimesh_collision()


func _add_vertex(surface: SurfaceTool, points: Array[Vector3], colors: Array[Color], index: int) -> void:
	surface.set_color(colors[index])
	surface.add_vertex(points[index])


func _terrain_color(radius: float, elevation: float) -> Color:
	var sand := Color(0.72, 0.62, 0.43)
	var beach_grass := Color(0.40, 0.48, 0.28)
	var forest := Color(0.17, 0.34, 0.20)
	var highland := Color(0.38, 0.39, 0.32)
	if radius > island_radius * 0.78:
		return sand.lerp(beach_grass, clampf((island_radius - radius) / (island_radius * 0.22), 0.0, 1.0))
	if elevation > 3.2:
		return forest.lerp(highland, clampf((elevation - 3.2) / 3.5, 0.0, 0.72))
	return beach_grass.lerp(forest, clampf(elevation / 4.0, 0.0, 0.82))


func _create_trees() -> void:
	var positions: Array[Vector3] = []
	var attempts := 0
	while positions.size() < tree_count and attempts < tree_count * 30:
		attempts += 1
		var angle := rng.randf_range(0.0, TAU)
		var radius := rng.randf_range(11.0, island_radius * 0.73)
		var point := Vector2(cos(angle) * radius, sin(angle) * radius)
		var y := height_at(point)
		if y < 0.3:
			continue
		positions.append(Vector3(point.x, y, point.y))

	var trunk := CylinderMesh.new()
	trunk.top_radius = 0.13
	trunk.bottom_radius = 0.22
	trunk.height = 1.9
	var trunk_material := StandardMaterial3D.new()
	trunk_material.albedo_color = Color(0.27, 0.16, 0.09)
	trunk_material.roughness = 1.0
	trunk.material = trunk_material
	_add_multimesh("TreeTrunks", trunk, positions, 0.9, 1.15, 0.95)

	var crown := CylinderMesh.new()
	crown.top_radius = 0.04
	crown.bottom_radius = 1.05
	crown.height = 2.9
	var crown_material := StandardMaterial3D.new()
	crown_material.albedo_color = Color(0.12, 0.29, 0.16)
	crown_material.roughness = 1.0
	crown.material = crown_material
	_add_multimesh("TreeCanopies", crown, positions, 2.45, 1.0, 1.0)


func _create_rocks() -> void:
	var positions: Array[Vector3] = []
	var attempts := 0
	while positions.size() < rock_count and attempts < rock_count * 30:
		attempts += 1
		var angle := rng.randf_range(0.0, TAU)
		var radius := rng.randf_range(13.0, island_radius * 0.82)
		var point := Vector2(cos(angle) * radius, sin(angle) * radius)
		var y := height_at(point)
		if y < 0.45:
			continue
		positions.append(Vector3(point.x, y, point.y))

	var rock_mesh := SphereMesh.new()
	rock_mesh.radius = 0.65
	rock_mesh.height = 1.0
	var rock_material := StandardMaterial3D.new()
	rock_material.albedo_color = Color(0.36, 0.39, 0.38)
	rock_material.roughness = 1.0
	rock_mesh.material = rock_material
	_add_multimesh("IslandRocks", rock_mesh, positions, 0.0, 0.65, 1.35)


func _add_multimesh(node_name: String, mesh: Mesh, positions: Array[Vector3], y_offset: float, min_scale: float, max_scale: float) -> void:
	if positions.is_empty():
		return
	var multi := MultiMesh.new()
	multi.transform_format = MultiMesh.TRANSFORM_3D
	multi.mesh = mesh
	multi.instance_count = positions.size()
	for i in range(positions.size()):
		var scale_value := rng.randf_range(min_scale, max_scale)
		var rotation := Basis(Vector3.UP, rng.randf_range(0.0, TAU))
		var basis := rotation.scaled(Vector3(scale_value, scale_value, scale_value))
		multi.set_instance_transform(i, Transform3D(basis, positions[i] + Vector3(0.0, y_offset, 0.0)))
	var instance := MultiMeshInstance3D.new()
	instance.name = node_name
	instance.multimesh = multi
	add_child(instance)
