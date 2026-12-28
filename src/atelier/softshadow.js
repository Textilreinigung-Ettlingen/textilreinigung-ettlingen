import { ShaderChunk } from 'three'

// Weiche Schatten mit Kontakthärtung: nah am Körper scharf, mit Abstand breiter.
// Ersetzt nur den Filterkern der PCF-Variante von three.js. 6 Suchproben, 14 Filterproben
// auf einer Vogel-Spirale, je Pixel gedreht. Materialien mit viel Überzeichnung (Teppichflor)
// setzen SOFT_SEARCH und SOFT_TAPS niedriger.
const kernel = /* glsl */ `#if defined( SHADOWMAP_TYPE_PCF )

      #ifndef SOFT_TAPS
        #define SOFT_TAPS 14
        #define SOFT_SEARCH 6
      #endif
      vec2 texel = vec2( 1.0 ) / shadowMapSize;
      float turn = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ) * 6.2831853;
      float blockers = 0.0;
      float depthSum = 0.0;
      for ( int i = 0; i < SOFT_SEARCH; i ++ ) {
        float r = sqrt( ( float( i ) + 0.5 ) / float( SOFT_SEARCH ) );
        float a = float( i ) * 2.3999632 + turn;
        float d = unpackRGBAToDepth( texture2D( shadowMap, shadowCoord.xy + vec2( cos( a ), sin( a ) ) * r * shadowRadius * texel ) );
        if ( d < shadowCoord.z ) { blockers += 1.0; depthSum += d; }
      }
      if ( blockers > 0.0 ) {
        float gap = ( shadowCoord.z - depthSum / blockers ) * 22.0;
        float spread = shadowRadius * clamp( gap, 0.16, 1.0 );
        float lit = 0.0;
        for ( int i = 0; i < SOFT_TAPS; i ++ ) {
          float r = sqrt( ( float( i ) + 0.5 ) / float( SOFT_TAPS ) );
          float a = float( i ) * 2.3999632 + turn;
          lit += texture2DCompare( shadowMap, shadowCoord.xy + vec2( cos( a ), sin( a ) ) * r * spread * texel, shadowCoord.z );
        }
        shadow = lit / float( SOFT_TAPS );
      }

    `

// Stoff ist beidseitig sichtbar: der Normalenversatz muss zur Kamera zeigen, sonst beschattet
// sich die Innenseite einer Lage selbst.
const flip = 'vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );'
if (ShaderChunk.shadowmap_vertex.includes(flip) && !ShaderChunk.shadowmap_vertex.includes('faceforward')) {
  ShaderChunk.shadowmap_vertex = ShaderChunk.shadowmap_vertex.replace(flip, `${flip}
    shadowWorldNormal = faceforward( shadowWorldNormal, worldPosition.xyz - cameraPosition, shadowWorldNormal );`)
}

const chunk = ShaderChunk.shadowmap_pars_fragment
const start = chunk.indexOf('#if defined( SHADOWMAP_TYPE_PCF )')
const end = chunk.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )')
export const softShadows = start > 0 && end > start
if (softShadows && !chunk.includes('blockers')) {
  ShaderChunk.shadowmap_pars_fragment = chunk.slice(0, start) + kernel + chunk.slice(end)
}
