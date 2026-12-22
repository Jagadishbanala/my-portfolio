import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import * as THREE from 'three/webgpu'
import { Game } from './Game.js'

export class ResourcesLoader
{
    constructor()
    {
        this.game = Game.getInstance()
        this.loaders = new Map()
        this.cache = new Map()
    }

    // Files are packed in window.WORLD_FILES, so the world also opens straight from a folder
    getLoader(_type)
    {
        if(this.loaders.has(_type))
            return this.loaders.get(_type)

        let loader = null

        if(_type === 'gltf')
        {
            const gltfLoader = new GLTFLoader()
            gltfLoader.register((parser) =>
            {
                // Pictures inside models load as <img>, never through fetch()
                parser.textureLoader = new THREE.TextureLoader()
                return { name: 'plain-pictures' }
            })

            loader = {
                load: (path, onLoad, onProgress, onError) =>
                {
                    const binary = atob(window.WORLD_FILES[path])
                    const bytes = new Uint8Array(binary.length)
                    for(let i = 0; i < binary.length; i++)
                        bytes[i] = binary.charCodeAt(i)
                    gltfLoader.parse(bytes.buffer, '', onLoad, onError)
                }
            }
        }
        else
        {
            const textureLoader = new THREE.TextureLoader()
            loader = {
                load: (path, onLoad, onProgress, onError) => textureLoader.load(window.WORLD_FILES[path], (texture) =>
                {
                    texture.flipY = false
                    onLoad(texture)
                }, undefined, onError)
            }
        }

        this.loaders.set(_type, loader)

        return loader
    }

    load(_files, _progressCallback = null)
    {
        return new Promise((resolve, reject) =>
        {
            let toLoad = _files.length
            const loadedResources = {}

            // Progress
            const progress = () =>
            {
                toLoad--

                if(typeof _progressCallback === 'function')
                    _progressCallback(toLoad, _files.length)
                
                if(toLoad === 0)
                    resolve(loadedResources)
            }

            // Save
            const save = (_file, _resource) =>
            {
                // Apply modifier
                if(typeof _file[3] !== 'undefined')
                    _file[3](_resource)
                    
                // Save in resources object
                loadedResources[_file[0]] = _resource

                // Save in cache
                this.cache.set(_file[1], _resource)
            }

            // Error
            const error = (_file) =>
            {
                console.log(`Resources > Couldn't load file ${_file[1]}`)
                reject(_file[1])
            }

            // Each file
            for(const _file of _files)
            {
                // In cache
                if(this.cache.has(_file[1]))
                {
                    // Save cached file directly in resources object
                    loadedResources[_file[0]] = this.cache.get(_file[1])

                    progress()
                }

                // Not in cache
                else
                {
                    const loader = this.getLoader(_file[2])
                    loader.load(
                        _file[1],
                        resource => {
                            save(_file, resource)
                            progress()
                        },
                        undefined,
                        error
                    )
                }
            }
        })
    }
}