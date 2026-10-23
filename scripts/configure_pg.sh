#!/bin/bash
set -e
echo "listen_addresses = '*'" >> /etc/postgresql/17/main/postgresql.conf
echo "host all all all trust" >> /etc/postgresql/17/main/pg_hba.conf
su - postgres -c "/usr/lib/postgresql/17/bin/pg_ctl -D /var/lib/postgresql/17/main restart"
