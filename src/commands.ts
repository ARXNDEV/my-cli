import { Command } from 'commander';
import chalk from 'chalk';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { z } from 'zod';
import { GithubService, WeatherService, QuoteService } from './services/api';

// Validation instances
const fileVal = z.string().min(1, 'File path must be provided');
const calcVal = z.number();

export abstract class BaseCommand {
    constructor(protected program: Command) { }
    abstract register(): void;
}

export class GreetCommand extends BaseCommand {
    register() {
        this.program
            .command('greet <name>')
            .description('Greet a user by name')
            .option('-s, --shout', 'Shout the greeting')
            .action((name, options) => {
                try {
                    z.string().min(2, "Name must be at least 2 chars").parse(name);
                    const greeting = `Hello, ${name}!`;
                    console.log(chalk.green(options.shout ? greeting.toUpperCase() : greeting));
                } catch (err: any) {
                    console.error(chalk.red(err.errors ? err.errors[0].message : err.message));
                }
            });
    }
}

export class FileInfoCommand extends BaseCommand {
    register() {
        this.program
            .command('fileinfo <filename>')
            .description('Get information about a file')
            .action((filename) => {
                try {
                    fileVal.parse(filename);
                    const filePath = path.resolve(process.cwd(), filename);
                    if (!fs.existsSync(filePath)) {
                        throw new Error("File not found");
                    }
                    const stats = fs.statSync(filePath);
                    console.log(chalk.blue(`File: ${filename}`));
                    console.log(chalk.yellow(`Size: ${stats.size} bytes`));
                    console.log(chalk.cyan(`Created: ${stats.birthtime}`));
                    console.log(chalk.cyan(`Modified: ${stats.mtime}`));
                } catch (err: any) {
                    console.error(chalk.red(err.message));
                }
            });
    }
}

export class GithubUserCommand extends BaseCommand {
    private service = new GithubService();

    register() {
        this.program
            .command('github <username>')
            .description('Fetch GitHub user information')
            .action(async (username) => {
                try {
                    z.string().min(1).parse(username);
                    console.log(chalk.gray(`Fetching GitHub info for ${username}...`));
                    const data = await this.service.getUserInfo(username);
                    console.log(chalk.green(`User: ${data.name || data.login}`));
                    console.log(chalk.blue(`Followers: ${data.followers} | Following: ${data.following}`));
                    console.log(chalk.cyan(`Public Repos: ${data.public_repos}`));
                    console.log(chalk.yellow(`URL: ${data.html_url}`));
                } catch (err: any) {
                    console.error(chalk.red(`Error: ${err.message}`));
                }
            });
    }
}

export class WeatherCommand extends BaseCommand {
    private service = new WeatherService();

    register() {
        this.program
            .command('weather <city>')
            .description('Fetch current weather for a city')
            .action(async (city) => {
                try {
                    z.string().min(1).parse(city);
                    console.log(chalk.gray(`Fetching weather for ${city}...`));
                    const data = await this.service.getWeather(city);
                    console.log(chalk.green(`Location: ${data.location}`));
                    console.log(chalk.yellow(`Temperature: ${data.weather.temperature}°C`));
                    console.log(chalk.blue(`Wind Speed: ${data.weather.windspeed} km/h`));
                } catch (err: any) {
                    console.error(chalk.red(`Error: ${err.message}`));
                }
            });
    }
}

export class QuoteCommand extends BaseCommand {
    private service = new QuoteService();

    register() {
        this.program
            .command('quote')
            .description('Fetch a random quote')
            .action(async () => {
                try {
                    console.log(chalk.gray(`Fetching random quote...`));
                    const data = await this.service.getRandomQuote();
                    console.log(chalk.green(`"${data.quote}" - ${data.author}`));
                } catch (err: any) {
                    console.error(chalk.red(`Error: ${err.message}`));
                }
            });
    }
}

export class UuidCommand extends BaseCommand {
    register() {
        this.program
            .command('uuid')
            .description('Generate a random UUID')
            .option('-c, --count <number>', 'Number of UUIDs to generate', '1')
            .action((options) => {
                try {
                    const count = parseInt(options.count, 10);
                    if (isNaN(count) || count < 1) throw new Error("Count must be >= 1");
                    for (let i = 0; i < count; i++) {
                        console.log(chalk.magenta(crypto.randomUUID()));
                    }
                } catch (err: any) {
                    console.error(chalk.red(`Error: ${err.message}`));
                }
            });
    }
}

export class Base64EncodeCommand extends BaseCommand {
    register() {
        this.program
            .command('b64enc <text>')
            .description('Encode string to Base64')
            .action((text) => {
                console.log(chalk.cyan(Buffer.from(text).toString('base64')));
            });
    }
}

export class Base64DecodeCommand extends BaseCommand {
    register() {
        this.program
            .command('b64dec <text>')
            .description('Decode string from Base64')
            .action((text) => {
                console.log(chalk.green(Buffer.from(text, 'base64').toString('ascii')));
            });
    }
}

export class CalcCommand extends BaseCommand {
    register() {
        this.program
            .command('calc <a> <op> <b>')
            .description('Calculate two numbers (ops: +, -, *, /)')
            .action((a, op, b) => {
                try {
                    const numA = calcVal.parse(parseFloat(a));
                    const numB = calcVal.parse(parseFloat(b));

                    let res: number;
                    switch (op) {
                        case '+': res = numA + numB; break;
                        case '-': res = numA - numB; break;
                        case '*': res = numA * numB; break;
                        case '/': res = numA / numB; break;
                        default: throw new Error("Invalid operator. Use +, -, *, or /");
                    }
                    console.log(chalk.yellow(`Result: ${res}`));
                } catch (err: any) {
                    console.error(chalk.red(`Error: ${err.message || 'Invalid input'}`));
                }
            });
    }
}

export class EchoCommand extends BaseCommand {
    register() {
        this.program
            .command('echo <words...>')
            .description('Echo back the words you input')
            .action((words) => {
                console.log(chalk.blue(words.join(' ')));
            });
    }
}

export class SysInfoCommand extends BaseCommand {
    register() {
        this.program
            .command('sysinfo')
            .description('Print memory and CPU info of the current Node process')
            .action(() => {
                const mem = process.memoryUsage();
                console.log(chalk.cyan(`=== System Info ===`));
                console.log(chalk.green(`Platform: ${process.platform}`));
                console.log(chalk.green(`Architecture: ${process.arch}`));
                console.log(chalk.blue(`Memory RSS: ${(mem.rss / 1024 / 1024).toFixed(2)} MB`));
                console.log(chalk.blue(`Heap Total: ${(mem.heapTotal / 1024 / 1024).toFixed(2)} MB`));
                console.log(chalk.blue(`Heap Used: ${(mem.heapUsed / 1024 / 1024).toFixed(2)} MB`));
                console.log(chalk.yellow(`Node Version: ${process.version}`));
            });
    }
}
