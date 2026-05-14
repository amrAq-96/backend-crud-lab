<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE");
header("Access-Control-Allow-Headers: Content-Type");

require_once "db.php";

$method = $_SERVER["REQUEST_METHOD"];

if ($method === "GET") {
    $stmt = $conn->prepare("SELECT * FROM documents ORDER BY id DESC");
    $stmt->execute();
    $documents = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode($documents);
    exit;
}

if ($method === "POST") {
    $data = json_decode(file_get_contents("php://input"), true);

    $title = $data["title"] ?? "";
    $content = $data["content"] ?? "";

    if ($title === "" || $content === "") {
        echo json_encode([
            "success" => false,
            "message" => "Title and content are required"
        ]);
        exit;
    }

    $stmt = $conn->prepare("INSERT INTO documents (title, content) VALUES (:title, :content)");
    $stmt->execute([
        ":title" => $title,
        ":content" => $content
    ]);

    echo json_encode([
        "success" => true,
        "message" => "Document created successfully",
        "id" => $conn->lastInsertId()
    ]);
    exit;
}

if ($method === "PUT") {
    $data = json_decode(file_get_contents("php://input"), true);

    $id = $data["id"] ?? "";
    $title = $data["title"] ?? "";
    $content = $data["content"] ?? "";

    if ($id === "" || $title === "" || $content === "") {
        echo json_encode([
            "success" => false,
            "message" => "ID, title, and content are required"
        ]);
        exit;
    }

    $stmt = $conn->prepare("UPDATE documents SET title = :title, content = :content WHERE id = :id");
    $stmt->execute([
        ":id" => $id,
        ":title" => $title,
        ":content" => $content
    ]);

    echo json_encode([
        "success" => true,
        "message" => "Document updated successfully"
    ]);
    exit;
}

if ($method === "DELETE") {
    $data = json_decode(file_get_contents("php://input"), true);

    $id = $data["id"] ?? "";

    if ($id === "") {
        echo json_encode([
            "success" => false,
            "message" => "ID is required"
        ]);
        exit;
    }

    $stmt = $conn->prepare("DELETE FROM documents WHERE id = :id");
    $stmt->execute([
        ":id" => $id
    ]);

    echo json_encode([
        "success" => true,
        "message" => "Document deleted successfully"
    ]);
    exit;
}

echo json_encode([
    "success" => false,
    "message" => "Method not allowed"
]);

?>