
'use strict';

const cp = require('child_process');
const Path = require('path');
const DirPath = Path.resolve(__dirname);
const Table = require('cli-table');
const Chalk = require('chalk');

const auditExceptions = require('./audit-exceptions.json');
const exceptions = auditExceptions.exceptions || [];
const ignoreDevDependencies = process.argv[2] === '--ignoreDevDependencies' ? true : false;

const parse = function(data) {
    var returnString = '';
    let vulnerabilities = data.vulnerabilities;
    if (!vulnerabilities || Object.keys(vulnerabilities).length === 0) {
        return {
            report: Chalk.green('(+)') + ' No known vulnerabilities found',
            exitCode: 0
        };
    }

    var table = new Table({
        head: ['Severity', 'Name', 'Fixed Module', 'Fixed Version', 'Path', 'More Info'],
        chars: {
            top: '',
            'top-mid': '',
            'top-left': '',
            'top-right': '',
            bottom: '',
            'bottom-mid': '',
            'bottom-left': '',
            'bottom-right': '',
            left: '',
            'left-mid': '',
            mid: '',
            'mid-mid': '',
            right: '',
            'right-mid': '',
            middle: ' '
        }
    });

    function getDetails(ref, path) {
        let result = [];
        ref.via.forEach(r => {
            if (typeof r === 'object') {
                if (exceptions.indexOf(r.url) === -1) {
                    result.push({moreInfo: r.url, path: path ? path + ' > ' + r.name : r.name});
                }
            } else if (typeof r === 'string') {
                result = result.concat(getDetails(vulnerabilities[r], path ? path + ' > ' + ref.name : ref.name));
            }
        });
        return result;
    }

    Object.keys(vulnerabilities).forEach(v => {
        if (vulnerabilities[v].isDirect) {
            let l = {};
            l.severity = vulnerabilities[v].severity;
            vulnerabilities[v].via.forEach(vis => {
                if (typeof vis === 'string') {
                    l.name = vis;
                    let reference = vulnerabilities[vis];
                    let details = getDetails(reference, vulnerabilities[v].name);
                    details.forEach(d => {
                        l = {...l, ...d};
                        l.fixedModule = vulnerabilities[v].fixAvailable?.name || 'No Fix Available';
                        l.fixedVersion = vulnerabilities[v].fixAvailable?.version || 'No Fix Available';
                        table.push([l.severity, l.name, l.fixedModule, l.fixedVersion, l.path, l.moreInfo]);
                    });
                } else if (typeof vis === 'object') {
                    if (exceptions.indexOf(vis.url) === -1) {
                        l.name = vis.name;
                        l.fixedModule = vulnerabilities[v].fixAvailable?.name || 'No Fix Available';
                        l.fixedVersion = vulnerabilities[v].fixAvailable?.version || 'No Fix Available';
                        l.path = vis.name;
                        l.moreInfo = vis.url;
                        table.push([l.severity, l.name, l.fixedModule, l.fixedVersion, l.path, l.moreInfo]);
                    }
                }
            });
        }
    });

    if (table.length === 0) {
        return {
            report: Chalk.green('(+)') + ' No known vulnerabilities found',
            exitCode: 0
        };
    }
    returnString += Chalk.red('(+) ') + table.length + ' vulnerabilities found\n';
    returnString += table.toString() + '\n';
    return {
        report: returnString,
        exitCode: 1
    };
};

let commandOpts = ['audit', '--json'];
if (ignoreDevDependencies) {
    commandOpts.push('--omit=dev');
}
var spawned = cp.spawn('npm', commandOpts, { env: process.env, cwd: DirPath });

var auditJson = '';
spawned.stdout.on('data', (data) => {
    auditJson = auditJson + data;
});

spawned.on('close', function () {
    var data = JSON.parse(auditJson || '{}');
    if (data.error) {
        console.error(data);
        process.exitCode = 1;
        process.exit(1);
    } else {
        var result = parse(data);
        console.log(result.report);
        process.exitCode = result.exitCode;
        process.exit(result.exitCode);
    }
});