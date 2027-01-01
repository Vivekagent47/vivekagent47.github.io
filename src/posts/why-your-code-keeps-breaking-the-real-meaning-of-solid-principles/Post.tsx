export default function Post() {
  return (
    <>
      <p><em>Five principles. Thousands of tutorials. Most of them miss the point entirely. Let's fix that.</em></p>
      <hr />
      <p>Okay so you've heard of SOLID. You've probably Googled it at some point, skimmed a definition, maybe nodded along to an explanation that made sense in the moment and then evaporated by the next morning.</p>
      <p>{"That's not your fault. Most SOLID tutorials teach you the acronym. Very few teach you "}<em>why it exists</em>{" — the actual pain it was invented to solve. And without that context, the principles feel like abstract rules you're supposed to follow because senior developers say so."}</p>
      <p>So before we go through each letter, let's install the right mental model. Because once you have it, SOLID stops being a checklist and starts being obvious.</p>
      <hr />
      <h2>The Mental Model: The God Class</h2>
      <p>You open a codebase and find this.</p>
      <p>One class. 2,000 lines. It handles user authentication, sends emails, logs errors, queries the database, and validates input — all in the same file.</p>
      <p>You need to change how emails are sent. You edit one method. Tests break in authentication. A logging format changes. The database queries slow down. Everything is connected to everything.</p>
      <p>{"This is a "}<strong>God Class</strong>. One of the most painful patterns in object-oriented code. Every change is a gamble. Every feature request is surgery. You're not writing code anymore — you're playing Jenga with a production system where every piece is load-bearing and nobody left a map.</p>
      <p>{"Over the decades, five design principles emerged to prevent exactly this. Collected and named by Robert Martin, with roots going back to Barbara Liskov and others. Five letters: "}<strong>S O L I D</strong>.</p>
      <p>Let's go through each one the right way — starting with why it exists, not just what it says.</p>
      <hr />
      <h2>S — Single Responsibility Principle</h2>
      <h3>What everyone thinks it means</h3>
      <p><em>"A class should only do one thing."</em></p>
      <h3>What it actually means</h3>
      <p><strong>A class should have only one reason to change.</strong></p>
      <p>This sounds similar but it's a completely different idea. If you take "only do one thing" literally, you'll end up splitting code so aggressively that you need 12 files just to send a single email. You've traded one nightmare for another.</p>
      <p>{"The real question to ask is: "}<strong>who can force this class to change?</strong></p>
      <p>Think about our God Class. The marketing team wants a new email template — that's one reason to change. The security team wants stronger password hashing — that's another. The ops team wants structured logging — that's a third. Three different stakeholders, three different reasons to change, all hitting the same file.</p>
      <p>SRP says: split it. One module for authentication. One for notifications. One for logging. Each one answers to a single stakeholder.</p>
      <pre tabIndex={0} role="region" aria-label="JavaScript example: Single Responsibility Principle before and after"><code className="language-javascript">{"// ❌ Before — one class, three stakeholders, three reasons to break\nclass UserManager {\n  hashPassword(password) { ... }      // security team owns this\n  sendWelcomeEmail(user) { ... }      // marketing team owns this\n  logUserActivity(action) { ... }     // ops team owns this\n  validateInput(data) { ... }\n  queryDatabase(userId) { ... }\n}\n\n// ✅ After — each class has one owner, one reason to change\nclass AuthService {\n  hashPassword(password) { ... }\n  validateCredentials(user, password) { ... }\n}\n\nclass NotificationService {\n  sendWelcomeEmail(user) { ... }\n  sendPasswordResetEmail(user) { ... }\n}\n\nclass ActivityLogger {\n  logUserActivity(action) { ... }\n  logError(error) { ... }\n}"}</code></pre>
      <p>{"Now when marketing changes the email format, "}<code>{"AuthService"}</code>{" stays untouched. When security updates the hash algorithm, "}<code>{"NotificationService"}</code>{" doesn't care. Nobody is doing surgery anymore."}</p>
      <p><strong>The warning:</strong>{" don't take it too far. SRP is about reasons to change, not counting methods. A class with three methods that all change for the same reason is fine — leave them together. Premature decomposition is its own kind of mess."}</p>
      <blockquote>
        <p><em>SRP doesn't mean your class should do one thing. It means your class should have one reason to change.</em></p>
      </blockquote>
      <hr />
      <h2>O — Open/Closed Principle</h2>
      <h3>What it means</h3>
      <p><strong>Software should be open for extension, closed for modification.</strong></p>
      <p>{"When you need to add new behavior, you should do it by "}<em>adding</em>{" code — not by "}<em>changing</em>{" code that already works."}</p>
      <p>Here's the scenario that makes this click immediately. You have a payment processor that handles credit cards and PayPal using a switch statement. Works fine. Then product says: add Crypto.</p>
      <p>So you open the switch, add a new case — and accidentally break the PayPal branch. A real bug shipped to production because you edited working code to add an unrelated feature.</p>
      <pre tabIndex={0} role="region" aria-label="JavaScript example: Open/Closed Principle before"><code className="language-javascript">{"// ❌ Before — every new payment method means opening this and risking a break\nfunction processPayment(type, amount) {\n  if (type === \"credit_card\") {\n    // credit card logic\n  } else if (type === \"paypal\") {\n    // paypal logic\n  }\n  // adding crypto here means opening this function\n  // and risking breaking everything above it\n}"}</code></pre>
      <p>{"OCP says: define a payment interface with a single "}<code>{"process"}</code>{" method. Credit Card gets a class. PayPal gets a class. Crypto? New class, new file. The core routing logic stays completely untouched."}</p>
      <pre tabIndex={0} role="region" aria-label="JavaScript example: Open/Closed Principle after"><code className="language-javascript">{"// ✅ After — adding Crypto is a new file, not a change to existing code\nclass CreditCardPayment {\n  process(amount) {\n    /* credit card logic */\n  }\n}\n\nclass PayPalPayment {\n  process(amount) {\n    /* paypal logic */\n  }\n}\n\nclass CryptoPayment {\n  process(amount) {\n    /* crypto — new file, nothing else touched */\n  }\n}\n\nfunction processPayment(paymentMethod, amount) {\n  paymentMethod.process(amount) // this line never changes\n}"}</code></pre>
      <p>Adding a payment method is now safe. You extend the system without modifying it. The PayPal code was never opened. Nothing that was working can break.</p>
      <p><strong>The pragmatic caveat:</strong>{" OCP is for code that changes frequently. If you only have two payment methods and that switch hasn't been touched in two years — leave it alone. The worst code is code abstracted for a future that never comes."}</p>
      <hr />
      <h2>L — Liskov Substitution Principle</h2>
      <h3>What it means</h3>
      <p><strong>If you replace a parent class with a subclass, the program should still behave correctly.</strong></p>
      <p>Named after Barbara Liskov, and it's the one that trips up almost everyone — because it starts with something that seems geometrically obvious and then shows you why that logic completely falls apart in code.</p>
      <p>{"A square is a rectangle. Width equals height. So "}<code>{"Square"}</code>{" should extend "}<code>{"Rectangle"}</code>, right?</p>
      <pre tabIndex={0} role="region" aria-label="JavaScript example: Liskov Substitution Principle violation"><code className="language-javascript">{"// ❌ Seems logical. Watch what happens.\nclass Rectangle {\n  setWidth(w) {\n    this.width = w\n  }\n  setHeight(h) {\n    this.height = h\n  }\n  getArea() {\n    return this.width * this.height\n  }\n}\n\nclass Square extends Rectangle {\n  setWidth(w) {\n    this.width = w\n    this.height = w // sides must be equal\n  }\n  setHeight(h) {\n    this.width = h // same\n    this.height = h\n  }\n}\n\n// A function that uses Rectangle:\nfunction testArea(rect) {\n  rect.setWidth(5)\n  rect.setHeight(10)\n  console.log(rect.getArea()) // expects 50\n}\n\ntestArea(new Rectangle()) // ✅ logs 50\ntestArea(new Square()) // ❌ logs 100 — silent wrong answer"}</code></pre>
      <p>The code compiled. The types checked out. And the answer is dead wrong.</p>
      <p>{"Here's what happened: "}<code>{"setWidth(5)"}</code>{" was fine. Then "}<code>{"setHeight(10)"}</code>{" silently overrode the width to 10 as well. The caller had no idea. The contract of "}<code>{"Rectangle"}</code>{" — that width and height are independent — was broken by the subclass."}</p>
      <p>That's a Liskov violation. When a subclass surprises the caller, you have the wrong abstraction.</p>
      <p><strong>The fix isn't better Square code.</strong>{" A mutable square should not extend a mutable rectangle. Their invariants are fundamentally incompatible. The correct move is to step back and find the abstraction they actually share:"}</p>
      <pre tabIndex={0} role="region" aria-label="JavaScript example: Liskov Substitution Principle fix"><code className="language-javascript">{"// ✅ Both extend Shape — they share getArea(), nothing else\nclass Shape {\n  getArea() {\n    throw new Error(\"implement getArea\")\n  }\n}\n\nclass Rectangle extends Shape {\n  constructor(width, height) {\n    super()\n    this.width = width\n    this.height = height\n  }\n  getArea() {\n    return this.width * this.height\n  }\n}\n\nclass Square extends Shape {\n  constructor(side) {\n    super()\n    this.side = side\n  }\n  getArea() {\n    return this.side * this.side\n  }\n}"}</code></pre>
      <p>Simple rule: if your subclass needs to override a method in a way that changes what the caller can expect — you have the wrong abstraction. Step back and redesign.</p>
      <hr />
      <h2>I — Interface Segregation Principle</h2>
      <h3>What it means</h3>
      <p><strong>Don't force classes to implement methods they don't need.</strong></p>
      <p>This one is about honesty in your code. An empty method — one that exists only to satisfy an interface but does nothing — is a lie baked into your architecture.</p>
      <p>{"Classic example. You have a "}<code>{"Worker"}</code>{" interface with two methods: "}<code>{"work()"}</code>{" and "}<code>{"eat()"}</code>{". Human workers implement both perfectly. Then you add a Robot. Robots work. Robots don't eat. But the interface forces "}<code>{"RobotWorker"}</code>{" to implement "}<code>{"eat()"}</code>{" anyway."}</p>
      <pre tabIndex={0} role="region" aria-label="JavaScript example: Interface Segregation Principle violation"><code className="language-javascript">{"// ❌ Interface forces Robot to lie\nclass Worker {\n  work() { ... }\n  eat()  { ... }   // robots don't eat\n}\n\nclass HumanWorker extends Worker {\n  work() { /* works */ }\n  eat()  { /* eats lunch */ }\n}\n\nclass RobotWorker extends Worker {\n  work() { /* works */ }\n  eat()  { /* ??? empty method. a lie. */ }\n}"}</code></pre>
      <p><code>{"RobotWorker.eat()"}</code>{" is a broken promise. You're telling every caller \"this thing can eat\" when it absolutely cannot. That's an empty method — and empty methods are where bugs hide and trust erodes."}</p>
      <p>ISP says: split it into smaller, focused interfaces. Clients depend only on what they actually use.</p>
      <pre tabIndex={0} role="region" aria-label="JavaScript example: Interface Segregation Principle fix"><code className="language-javascript">{"// ✅ Segregated — each interface is an honest promise\nclass Workable {\n  work() {\n    throw new Error(\"implement work\")\n  }\n}\n\nclass Feedable {\n  eat() {\n    throw new Error(\"implement eat\")\n  }\n}\n\n// Human implements both — it can honestly fulfill both contracts\nclass HumanWorker extends Workable {\n  work() {\n    /* works */\n  }\n  eat() {\n    /* eats */\n  }\n}\n\n// Robot implements only what it can actually do\nclass RobotWorker extends Workable {\n  work() {\n    /* works */\n  }\n  // no eat() — and that's correct, it never promised it could\n}"}</code></pre>
      <p>No empty methods. No lies. Every interface is a contract the class can fully keep.</p>
      <hr />
      <h2>D — Dependency Inversion Principle</h2>
      <h3>What it means</h3>
      <p><strong>High-level modules should not depend on low-level modules. Both should depend on abstractions.</strong></p>
      <p>This is the principle that ties everything else together — and the one most commonly confused with something else entirely. Let's clear that up right away:</p>
      <ul>
        <li><strong>Dependency Injection</strong>{" is a "}<em>technique</em>{" — you pass the dependency in from outside rather than creating it internally"}</li>
        <li><strong>Dependency Inversion</strong>{" is a "}<em>principle</em>{" — both layers point toward a shared abstraction"}</li>
      </ul>
      <p>You can have injection without inversion. You can theoretically have inversion without injection. They're different ideas. Don't mix them up.</p>
      <p>{"Here's the problem DIP solves. Your "}<code>{"OrderService"}</code>{" creates a "}<code>{"MySQLRepository"}</code>{" directly:"}</p>
      <pre tabIndex={0} role="region" aria-label="JavaScript example: Dependency Inversion Principle violation"><code className="language-javascript">{"// ❌ High-level service hardcoded to low-level detail\nclass OrderService {\n  constructor() {\n    this.db = new MySQLRepository() // knows MySQL by name\n  }\n  getOrder(id) {\n    return this.db.findById(id) // calling MySQL-specific methods\n  }\n}"}</code></pre>
      <p><code>{"OrderService"}</code>{" now "}<em>knows</em>{" it's talking to MySQL. If you switch to Postgres, you rewrite "}<code>{"OrderService"}</code>. If five other services do the same thing, you rewrite all five. One low-level change ripples through your entire system. That ripple effect can sink a project.</p>
      <p>{"DIP flips the arrows. Instead of "}<code>{"OrderService"}</code>{" depending "}<em>down</em>{" on MySQL, both depend "}<em>inward</em>{" on an abstraction — a shared "}<code>{"Repository"}</code>{" interface."}</p>
      <pre tabIndex={0} role="region" aria-label="JavaScript example: Dependency Inversion Principle fix"><code className="language-javascript">{"// ✅ Both layers depend on the abstraction — the arrows are reversed\nclass Repository {\n  findById(id) {\n    throw new Error(\"implement findById\")\n  }\n  save(entity) {\n    throw new Error(\"implement save\")\n  }\n}\n\nclass MySQLRepository extends Repository {\n  findById(id) {\n    /* MySQL specific */\n  }\n  save(entity) {\n    /* MySQL specific */\n  }\n}\n\nclass PostgresRepository extends Repository {\n  findById(id) {\n    /* Postgres specific */\n  }\n  save(entity) {\n    /* Postgres specific */\n  }\n}\n\nclass OrderService {\n  constructor(repository) {\n    // passed in from outside (injection)\n    this.db = repository // only knows about the interface (inversion)\n  }\n  getOrder(id) {\n    return this.db.findById(id)\n  }\n}\n\n// Switching databases = one line change, nowhere near OrderService\nconst service = new OrderService(new PostgresRepository())"}</code></pre>
      <p>{"Notice what happened to the dependency arrows. Before: "}<code>{"OrderService → MySQL"}</code>{". After: "}<code>{"OrderService → Repository ← MySQL"}</code>. Both point toward the abstraction. High-level policy no longer depends on low-level detail. That's the inversion.</p>
      <p>{"And because "}<code>{"OrderService"}</code>{" only knows about the interface, your tests can pass in a mock repository with fake data and the service will never know the difference. That's the bonus: code that follows DIP is almost always easier to test."}</p>
      <hr />
      <h2>Putting It All Together</h2>
      <p>Here's the honest one-liner for each principle — the thing I wish someone had told me before I spent time memorizing formal definitions:</p>
      <div className="table-wrap" tabIndex={0} role="region" aria-labelledby="solid-summary-caption">
        <table>
          <caption id="solid-summary-caption">Summary of the five SOLID principles</caption>
          <thead>
            <tr><th scope="col">Principle</th><th scope="col">The Real Point</th></tr>
          </thead>
          <tbody>
            <tr><td><strong>SRP</strong></td><td>One stakeholder per class. Stop building things everyone is afraid to touch.</td></tr>
            <tr><td><strong>OCP</strong></td><td>Add new behavior with new code, not by editing old code.</td></tr>
            <tr><td><strong>LSP</strong></td><td>Subclasses shouldn't silently break what their parent promised.</td></tr>
            <tr><td><strong>ISP</strong></td><td>Don't make classes implement promises they can't keep.</td></tr>
            <tr><td><strong>DIP</strong></td><td>High-level logic shouldn't know or care about low-level details.</td></tr>
          </tbody>
        </table>
      </div>
      <p>Together, they move you from "every feature request is terrifying surgery" to "I know exactly where to make this change and nothing else will break."</p>
      <p>That's the goal. Not the acronym. Not the textbook definition. Just code that you — and everyone who comes after you — can actually work with safely.</p>
      <hr />
      <h2>The One Question to Ask Before Every Change</h2>
      <p>Next time you're about to edit a working class, pause for five seconds and ask yourself:</p>
      <blockquote>
        <p><em>Am I performing surgery on something that should never have been this large — or am I safely extending a system that was designed to grow?</em></p>
      </blockquote>
      <p>If it's surgery — that's your signal. Not to refactor everything right now (that's its own rabbit hole), but to make it slightly better than you found it. Extract a function. Split a responsibility. Add a comment explaining the why. Leave it cleaner than you found it.</p>
      <p>That's how good codebases stay good. And it's how bad ones slowly, quietly get better.</p>
      <hr />
      <p><em>If LSP finally clicked for you today — you're not alone, that Square/Rectangle thing breaks everyone's brain the first time.</em></p>
    </>
  );
}
