-- psql reads only this container's generated local password.
\getenv local_password POSTGRES_PASSWORD
ALTER ROLE authenticator WITH PASSWORD :'local_password';
ALTER ROLE supabase_auth_admin WITH PASSWORD :'local_password';
ALTER ROLE supabase_storage_admin WITH PASSWORD :'local_password';
