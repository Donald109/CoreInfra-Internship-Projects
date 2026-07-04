const readline = require("readline");
const rl = readline.createInterface({
   input: process.stdin,
   output: process.stdout,
});
let tasks = [];
function addTask(title) {
    const newTask = {
        title: title,
        done: false,
    };
    tasks.push(newTask);
    console.log(`Task added: "${title}"`);
}
function viewTasks(){
    if (tasks.length === 0) {
        console.log("No tasks yet.");
        return;
    }
    console.log("\n===== YOUR TASKS =====");
    tasks.forEach((task, index) => {
        const status = task.done ? "✔" : "✘";
        console.log(`${index + 1}. [${status}] ${task.title}`);
    });
}
function completeTask(taskNumber) {
    const index = taskNumber - 1;

    if (index <0 || index >= tasks.length) {
        console.log("Invalid task number.");
        return;
    }
    tasks[index].done = true;
    console.log(`Tasks marked as done: "${tasks[index].title}"`);
}
function deleteTask(taskNumber) {
    const index = taskNumber - 1;
    if (index < 0 || index>= tasks.length) {
        console.log("Invalid task number.");
        return;
    }
    const removed = tasks.splice(index, 1);
    console.log(`Task deleted: "${removed[0].title}`);
}
function showMenu() {
    console.log("\n===== CONSOLE TODO APP =====");
    console.log("1. Add Task");
    console.log("2. View Tasks");
    console.log("3. Complete Tasks");
    console.log("4. Delete Task");
    console.log ("5. Exit");
    console.log("===============================");
}
function askAction() {
    showMenu();
    rl.question("Choose an option (1-5): ", (choice) => {
        if (choice === "5") {
            console.log("Goodbye!");
            rl.close();
            return;
        }
        if (choice === "1") {
            rl.question("Enter task title: ", (title) => {
                addTask(title);
                askAction();
            });
            return;
        }
        if (choice === "2") {
            viewTasks();
            askAction();
            return;
        }
     if (choice === "3") {
    viewTasks();
    rl.question("Enter task number to complete: ", (numStr) => {
        const taskNumber = parseInt(numStr);
        completeTask(taskNumber);
        askAction();
    });
    return;
    }
    if (choice === "4") {
        viewTasks();
        rl.question("Enter task number to delete: ", (numStr) => {
            const taskNumber = parseInt(numStr);
            deleteTask(taskNumber);
            askAction();
        });
        return;
    }
});
  }
console.log("Welcome to CoreInfra Console Todo App");
askAction();
