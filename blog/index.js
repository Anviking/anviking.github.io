import Markdoc from '@markdoc/markdoc';
import transformer from '@markdoc/markdoc';
import fs from 'fs';
import 'prismjs';
//import 'prismjs/themes/prism.css';

const source = fs.readFileSync('./blog.md').toString('utf8');
const ast = Markdoc.parse(source);

const fence = {
  render: 'code',
  attributes: {
    language: {
      type: String,
      description:
        'The programming language of the code block. Place it after the backticks.'
    }
  }
};

export const callout = {
  render: 'Callout',
  description: 'Display the enclosed content in a callout box',
  children: ['paragraph', 'tag', 'list'],
  attributes: {
    type: {
      type: String,
      default: 'note',
      matches: ['caution', 'check', 'note', 'warning'],
      errorLevel: 'critical',
      description:
        'Controls the color and icon of the callout. Can be: "caution", "check", "note", "warning"'
    },
    title: {
      type: String,
      description: 'The title displayed at the top of the callout'
    }
  }
};

const content = Markdoc.transform(ast, {
  nodes: {
    fence
  },
  tags: {
    callout,
    switch: {
      attributes: { primary: { render: false } },
      transform(node, config) {
        const attributes = node.transformAttributes(config);

        const child = node.children.find(
          (child) => child.attributes.primary === attributes.primary
        );

        return child ? transformer.node(child, config) : [];
      }
    },
    case: {
      attributes: { primary: { render: false } }
    }
  }
});

const rendered = Markdoc.renderers.html(content);
const template = fs.readFileSync('./template.html').toString('utf8');
const html = template.replace(/{{ CONTENT }}/, rendered);

fs.writeFileSync('blog.html', html, { flag: 'w+' }, err => console.log(err));


