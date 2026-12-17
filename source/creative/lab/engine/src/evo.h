// Rookline Evolution additions, 2026-12-13, GPLv3. Input units are
// internal PlentyChess scores, not the normalized UCI centipawn scale.
#pragma once
#include <array>
#include <algorithm>
#include <cmath>
#ifdef EVOLUTION
#include "weights.h"
#endif
struct EvoTrace {
    double volatility=0.0, switches=0.0;
    uint64_t previousNodes=0;
    using Input=std::array<float,16>;
    Input observe(int d, int selective,int pieces,int legal,float best,float second,
        uint64_t nodes, bool check,bool take,int stable,int delta,int score,int drift,float tm) {
        volatility=.65*volatility+.35*std::min(300,std::abs(delta));
        switches=.7*switches+.3*(stable==0);
        float ratio=float(previousNodes)/std::max<uint64_t>(1,nodes);
        previousNodes=nodes;
        return {d/20.f, (selective-d)/20.f, pieces/32.f, legal/45.f,best,second,ratio,
              float(check),float(take),stable/10.f,std::clamp(delta/100.f,-3.f,3.f),
              std::min(5.f,std::abs(score)/150.f),float(volatility/100),float(switches),
              std::min(4.f,std::abs(drift)/150.f),tm/2.f};
    }
#ifdef EVOLUTION
    float windowScale=1.f;
    float predict(const Input& x,int clockGain,int windowGain) {
        float s0=evo::outBias[0],s1=evo::outBias[1];
        for(int h=0;h<evo::width;h++) {
            float sum=evo::bias[h];
            for(int i=0;i<16;i++) sum+=x[i]*evo::weights[h][i];
            s0+=evo::output[0][h]*std::max(sum,0.f);
            s1+=evo::output[1][h]*std::max(sum,0.f);
        }
        // Keep the base engine's safety cap. Redistribute a bounded fraction
        // of the soft budget only when normal game clocks are available.
        auto sigmoid=[](float s){return 1.f/(1.f+std::exp(-std::clamp(s,-15.f,15.f)));};
        windowScale=std::clamp(1.f+.01f*windowGain*(sigmoid(s1)-evo::center[1]),.55f,1.75f);
        // Scale the soft time limit within the configured bounds.
        float scale = clockGain==100 ? .99125f : clockGain==50 ? .9944f : clockGain==150 ? .99178f : 1.f;
        return scale*std::clamp(1.f+.01f*clockGain*(sigmoid(s0)-evo::center[0]),0.78f,1.28f);
    }
#endif
};
