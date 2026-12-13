/* Site manifest: order here = reading order (prev/next). Edit when adding pages. */
window.NB = {
  tracks: [
    { id: "pb", name: "Python Basic", color: "#0b6e66", desc: "Interviewer প্রথমেই যা জিজ্ঞেস করে — Execution, Memory, Data Structures, OOP basics",
      pages: [
        { slug: "py-execution", title: "Python কীভাবে চলে?", desc: "Interpreter, Bytecode, PVM, .pyc, dis" },
        { slug: "py-memory", title: "Memory, GC ও Argument Passing", desc: "Reference counting, GC, mutable/immutable, is vs ==" },
        { slug: "py-datastructures", title: "List, Tuple, Set, Dict", desc: "Hash table, copy, sort, merge, packing/unpacking" },
        { slug: "py-functions-oop", title: "Functions, Lambda ও OOP Basics", desc: "self, __init__, classmethod, name mangling, monkey patching" },
        { slug: "py-core-misc", title: "Core Quick-fire", desc: "str/repr, serialization, PEP 8, pip, literals, operators, list comprehension" }
      ] },
    { id: "pa", name: "Python Advanced", color: "#6d28d9", desc: "Senior-level deep dive — GIL, asyncio, decorators, metaclass, profiling",
      pages: [
        { slug: "py-concurrency", title: "GIL, Threading, Multiprocessing, Asyncio", desc: "কোনটা কখন — I/O-bound vs CPU-bound" },
        { slug: "py-iter-gen", title: "Iterators, Generators, Coroutines, itertools", desc: "yield, yield from, lazy evaluation" },
        { slug: "py-decorators-cm", title: "Decorators ও Context Managers", desc: "functools.wraps, contextlib, __enter__/__exit__" },
        { slug: "py-oop-advanced", title: "Advanced OOP", desc: "MRO, ABC, metaclass, dunder methods, design patterns, composition" },
        { slug: "py-meta", title: "Metaprogramming ও Introspection", desc: "getattr, __slots__, exec/eval, descriptors" },
        { slug: "py-ds-stdlib", title: "Advanced Data Structures (stdlib)", desc: "collections, heapq, queue, array" },
        { slug: "py-profiling", title: "Profiling, Performance ও Memory Optimization", desc: "cProfile, py-spy, tracemalloc, lru_cache, perf" },
        { slug: "py-testing", title: "Testing ও Debugging", desc: "pytest, unittest.mock, pdb, logging" }
      ] },
    { id: "web", name: "Django & FastAPI (Server-side)", color: "#c2410c", desc: "WSGI/ASGI, request lifecycle, deployment, scaling, security",
      pages: [
        { slug: "web-server-basics", title: "Server, WSGI/ASGI ও Request Lifecycle", desc: "Gunicorn, Uvicorn, Nginx, middleware, concurrency" },
        { slug: "web-scaling-security", title: "Scaling, Caching ও Security", desc: "Load balancing, Redis, CSRF, CORS, rate limit, DI, secrets" }
      ] },
    { id: "db", name: "Database (SQL + Design)", color: "#1d4ed8", desc: "Basic থেকে Advanced — SQL, Indexing, Transactions, NoSQL, Scaling",
      pages: [
        { slug: "db-fundamentals", title: "Database Fundamentals", desc: "DBMS/RDBMS, keys, view, procedure, trigger, DELETE vs TRUNCATE" },
        { slug: "db-sql", title: "SQL Queries (Basic → Advanced)", desc: "JOIN, GROUP BY, subquery, CTE, window function, 2nd highest" },
        { slug: "db-design", title: "Database Design ও Normalization", desc: "ER, relationships, 1NF-3NF/BCNF, e-commerce schema, OLTP/OLAP" },
        { slug: "db-index-perf", title: "Indexing ও Query Optimization", desc: "B-Tree, clustered, covering index, EXPLAIN" },
        { slug: "db-transactions", title: "Transactions, ACID ও Concurrency", desc: "Isolation levels, deadlock, MVCC, optimistic/pessimistic" },
        { slug: "db-nosql-distributed", title: "NoSQL, CAP ও Distributed DB", desc: "Document/KV/Graph, CAP, sharding, replication, partitioning" },
        { slug: "db-ops", title: "Security, Backup, ETL ও Cloud", desc: "SQL injection, PITR, data warehouse, cloud, big data, misc" }
      ] }
  ]
};
