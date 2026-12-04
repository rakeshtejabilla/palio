# Sample Queries and Mutations for SyncJobs (Local)

## Headers
```
{
  "Authorization": "Bearer <admin_token>"
}
```

---

## Mutation: Start Pull Sync
```
mutation {
  startPullSync(startPullSyncInput: {
    entity: USER,
    direction: PULL
  }) {
    id
    status
    entity
    direction
  }
}
```

---

## Mutation: Start Push Sync
```
mutation {
  startPushSync(startPushSyncInput: {
    entity: USER,
    direction: PUSH
  }) {
    id
    status
    entity
    direction
  }
}
```

---

## Query: Get Sync Job
```
query {
  getSyncJob(id: 1) {
    id
    status
    entity
    direction
  }
}
```
