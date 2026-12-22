CREATE TABLE "Line" (
    "id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "yield" DOUBLE PRECISION NOT NULL,
    "temp" DOUBLE PRECISION NOT NULL,
    CONSTRAINT "Line_pkey" PRIMARY KEY ("id")
);

-- Supabase REST API는 이 테이블에 공개 접근할 수 없다.
ALTER TABLE "Line" ENABLE ROW LEVEL SECURITY;
