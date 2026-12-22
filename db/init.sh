#!/bin/sh
# 컨테이너 첫 기동 때 한 번만 실행된다 (볼륨을 지우면 다시 실행)
set -e
cd /db
psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB" -f sephora.sql -f schema.sql
psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB" -f seed/load.sql
