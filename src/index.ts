#!/usr/bin/env node

import { Command } from 'commander';
import {
    GreetCommand,
    FileInfoCommand,
    GithubUserCommand,
    WeatherCommand,
    QuoteCommand,
    UuidCommand,
    Base64EncodeCommand,
    Base64DecodeCommand,
    CalcCommand,
    EchoCommand,
    SysInfoCommand
} from './commands';

class MyCLI {
    private program: Command;

    constructor() {
        this.program = new Command();
        this.setupProgram();
        this.registerCommands();
    }

    private setupProgram() {
        this.program
            .name('mycli')
            .description('A comprehensive CLI tool built with Node.js and TypeScript, applying OOP concepts')
            .version('1.0.0', '-v, --version', 'Output the current version');
    }

    private registerCommands() {
        const commands = [
            new GreetCommand(this.program),
            new FileInfoCommand(this.program),
            new GithubUserCommand(this.program),
            new WeatherCommand(this.program),
            new QuoteCommand(this.program),
            new UuidCommand(this.program),
            new Base64EncodeCommand(this.program),
            new Base64DecodeCommand(this.program),
            new CalcCommand(this.program),
            new EchoCommand(this.program),
            new SysInfoCommand(this.program)
        ];

        commands.forEach(cmd => cmd.register());
    }

    public run() {
        this.program.parse(process.argv);
    }
}

const cli = new MyCLI();
cli.run();
