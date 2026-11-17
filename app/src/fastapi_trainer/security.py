import hashlib

from pwdlib import PasswordHash


def hash_password(password: str) -> str:
    return PasswordHash.recommended().hash(password)

def hash_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()

def check_hash_token(token: str, token_hash: str) -> bool:
    return hash_token(token) == token_hash

def check_hash_password(password: str, password_hash: str) -> bool:
    return PasswordHash.recommended().verify(password, password_hash)

