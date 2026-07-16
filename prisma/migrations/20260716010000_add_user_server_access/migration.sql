PRAGMA foreign_keys=ON;

CREATE TABLE IF NOT EXISTS "UserServerAccess" (
    "userId" INTEGER NOT NULL,
    "serverId" INTEGER NOT NULL,
    CONSTRAINT "UserServerAccess_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "UserServerAccess_serverId_fkey" FOREIGN KEY ("serverId") REFERENCES "Server" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    PRIMARY KEY ("userId", "serverId")
);

CREATE INDEX IF NOT EXISTS "UserServerAccess_serverId_idx" ON "UserServerAccess"("serverId");
