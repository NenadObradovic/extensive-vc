/**
 * Build README.md (GitHub) from readme.txt (WordPress.org)
 *
 * GitHub intro from README.md is kept, features, installation and full changelog are taken from readme.txt.
 * Usage: npm run readme
 */
const fs = require( 'fs' );
const path = require( 'path' );

const ROOT = path.resolve( __dirname, '..' );

const read = ( file ) => fs.readFileSync( path.join( ROOT, file ), 'utf8' ).replace( /\r\n/g, '\n' );
const txt = read( 'readme.txt' );
const md = read( 'README.md' );

const between = ( content, start, end ) => {
	const from = content.indexOf( start );
	const to = content.indexOf( end, from + start.length );

	if ( from < 0 || to < 0 ) {
		throw new Error( 'Section not found: ' + start );
	}

	return content.slice( from, to );
};

const header = ( name ) => ( txt.match( new RegExp( '^' + name + ':\\s*(.+)$', 'm' ) ) || [] )[ 1 ].trim();

// Intro is GitHub specific, so it stays as it is
const intro = md.slice( 0, md.indexOf( '<h3>Features</h3>' ) );

const features = between( txt, '<h3>Features</h3>', '== Installation ==' ).trim();
const installation = between( txt, '== Installation ==', '== Frequently Asked Questions ==' ).replace( '== Installation ==', '' ).trim();

const changelog = between( txt, '== Changelog ==', '== Upgrade Notice ==' )
	.replace( '== Changelog ==', '' )
	.trim()
	.split( '\n' )
	.map( ( line ) => {
		line = line.trim();

		const version = line.match( /^=?\s*(\d+(?:\.\d+)*)\s*=?$/ );

		if ( version ) {
			return '\n<h5>' + version[ 1 ] + '</h5>';
		}

		if ( line.startsWith( '- ' ) || line.startsWith( '* ' ) ) {
			return '- ' + line.slice( 2 ) + ' <br />';
		}

		return line;
	} )
	.join( '\n' )
	.replace( /\n{3,}/g, '\n\n' )
	.trim();

const output = intro +
	features + '\n\n' +
	'<h3>Requirements</h3>\n\n' +
	'- WordPress ' + header( 'Requires at least' ) + ' or higher (tested up to ' + header( 'Tested up to' ) + ') <br />\n' +
	'- PHP ' + header( 'Requires PHP' ) + ' or higher <br />\n' +
	'- <a href="https://codecanyon.net/item/visual-composer-page-builder-for-wordpress/242431?ref=extensive-vc-addon" target="_blank">WPBakery Page Builder</a> plugin <br />\n\n' +
	'<h3>Installation</h3>\n' + installation + '\n\n' +
	'<h3>Development</h3>\n\n' +
	'Plugin assets are built with webpack (Node.js 22 or higher is required). <br />\n\n' +
	'1. Install dependencies with <code>npm install</code>\n' +
	'2. Build assets with <code>npm run build</code> (main and per element css/js files, local fonts and social icons)\n' +
	'3. Create clean plugin package with <code>npm run release -- --no-svn --zip</code> (zip file is created inside dist folder)\n\n' +
	'<h3>Documentation</h3>\n' +
	'You can find all instructions about plugin and all shortcodes in website <a href="http://wprealize.com/"><strong>WP Realize - Extensive VC</strong></a>\n\n' +
	'<h3>Changelog</h3>\n\n' + changelog + '\n';

fs.writeFileSync( path.join( ROOT, 'README.md' ), output.replace( /\n/g, '\r\n' ) );

console.log( '[build-readme] README.md updated, ' + ( changelog.match( /<h5>/g ) || [] ).length + ' versions in changelog' );
