#include <iostream>
#include <map>
#include <string>
using namespace std;

int main(){map<string,map<int,int>> a;a["x"][3]+=1;cout<<a["x"][3];return 0;}
