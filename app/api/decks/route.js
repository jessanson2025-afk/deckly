const data = [
  [
    "Data Structures",
    "Which structure follows LIFO?|Stack",
    "Which structure follows FIFO?|Queue",
    "What links two nodes in a singly linked list?|A next pointer",
    "What is the average lookup time in a hash table?|O(1)",
    "Which traversal uses a queue?|Breadth-first search",
    "Which tree traversal visits left, root, right?|Inorder",
  ],
  [
    "Operating Systems",
    "What is a process?|A program in execution",
    "What is a context switch?|Saving one task’s state and restoring another’s",
    "What is a deadlock?|Tasks wait indefinitely for resources held by each other",
    "What is paging?|Mapping fixed-size virtual pages to physical frames",
    "Which algorithm uses a time quantum?|Round robin",
  ],
  [
    "Japanese N5",
    "雨 (あめ)|Rain",
    "明日 (あした)|Tomorrow",
    "学校 (がっこう)|School",
    "水 (みず)|Water",
    "本 (ほん)|Book",
    "猫 (ねこ)|Cat",
    "山 (やま)|Mountain",
    "火 (ひ)|Fire",
  ],
  [
    "Java OOP",
    "What is encapsulation?|Bundling state and methods while controlling access",
    "Which keyword subclasses a class?|extends",
    "What is overloading?|Same method name with different parameter lists",
    "Can a class extend two classes in Java?|No",
  ],
  [
    "Computer Networks",
    "What does DNS resolve?|Domain names to records such as IP addresses",
    "Which protocol guarantees ordered bytes over a connection?|TCP",
    "What does HTTP stand for?|Hypertext Transfer Protocol",
    "Which device routes packets between networks?|Router",
  ],
  [
    "Database Systems",
    "What uniquely identifies a row?|A primary key",
    "Which SQL clause filters rows before grouping?|WHERE",
    "What combines related rows from tables?|JOIN",
    "What undoes an uncommitted transaction?|ROLLBACK",
  ],
];
export function GET() {
  return Response.json(
    data.map(([title, ...lines], i) => ({
      id: String(i),
      title,
      color: i,
      cards: lines.map((line, j) => {
        const [q, a] = line.split("|");
        return { q, a, known: j < [3, 2, 6, 1, 2, 0][i] };
      }),
    })),
  );
}
