import importlib


def load_backend(backends: dict[str, str], name: str, env_name: str):
    if name not in backends:
        raise ValueError(f"{env_name}={name!r}, допустимо: {', '.join(backends)}")
    module_name, _, class_name = backends[name].partition(":")
    module = importlib.import_module(module_name)
    return getattr(module, class_name)()