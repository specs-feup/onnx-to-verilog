function argumentString(name: string, value: string | number | null): string {
    if (value == null) return name;
    return `${name}=${value}`;
}

function argumentList(args: { [key: string]: string | number | null }): string[] {
    return Object.entries(args).map(([name, value]) => argumentString(name, value));
}

export { argumentList };
